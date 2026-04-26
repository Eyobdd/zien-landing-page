import { storage } from "./adapter";
import { AuthState, User } from "./types";

const AUTH_KEY = "zien_auth";
const USER_FLAG_KEY = "zien_user";

// zien_users is a device-local table of all registered users.
// It enables phone number existence checks without an active session.
// When migrating to a backend, this entire table is replaced by
// the users table in your database. registerUser becomes a signup
// API call, lookupUserByPhone becomes a query, and this key is deleted.
const USERS_TABLE_KEY = "zien_users";

/** Get the current session state. Returns unauthenticated state if none exists. */
export async function getSession(): Promise<AuthState> {
  const state = await storage.get<AuthState>(AUTH_KEY);
  if (state?.isAuthenticated && state.user) {
    return state;
  }
  return { isAuthenticated: false, user: null };
}

/** Persist a new authenticated session. */
export async function signIn(user: User): Promise<void> {
  // If signing in by phone only (e.g. returning user from /signin),
  // look up the full user record from the users table so the session
  // gets the correct name and pronunciation.
  let resolvedUser = user;
  if (user.phoneNumber) {
    const stored = await lookupUserByPhone(user.phoneNumber);
    if (stored) {
      resolvedUser = stored;
    }
  }
  await storage.set<AuthState>(AUTH_KEY, {
    isAuthenticated: true,
    user: resolvedUser,
  });
  await storage.set(USER_FLAG_KEY, "true");
}

/** Clear the session entirely. */
export async function signOut(): Promise<void> {
  await storage.remove(AUTH_KEY);
  await storage.remove(USER_FLAG_KEY);
}

/**
 * Has this person ever completed onboarding?
 * Replaces raw reads of the "zien_user" flag.
 * When migrating to a real backend, this becomes a server-side check.
 */
export async function hasEverUsedApp(): Promise<boolean> {
  const flag = await storage.get<string>(USER_FLAG_KEY);
  return flag === "true";
}

// ─── Users Table ─────────────────────────────────────────────

/**
 * Add a user to the local users table. Called once during onboarding
 * after the user completes account setup.
 *
 * When migrating to a backend, this becomes a POST to a users API
 * or is handled by the auth provider's signup flow. The call site
 * stays the same.
 */
export async function registerUser(user: User): Promise<void> {
  const users = (await storage.get<User[]>(USERS_TABLE_KEY)) ?? [];
  const idx = users.findIndex(u => u.phoneNumber === user.phoneNumber);
  if (idx >= 0) {
    users[idx] = user;
  } else {
    users.push(user);
  }
  await storage.set(USERS_TABLE_KEY, users);
}

// ─── Phone Lookup ────────────────────────────────────────────

/**
 * PRIVATE — not exported. Used only inside auth.ts for internal logic.
 * Looks up a user from the local users table by phone number.
 * When migrating to a backend, this becomes a server-side-only function.
 */
async function lookupUserByPhone(
  phoneNumber: string
): Promise<User | null> {
  const users = await storage.get<User[]>(USERS_TABLE_KEY);
  if (!users) return null;
  return users.find(u => u.phoneNumber === phoneNumber) ?? null;
}

/**
 * Check whether a user with this phone number exists.
 * Returns only a boolean — no user data is exposed.
 *
 * This is the function that client-facing components should call.
 * It deliberately does not return user details to prevent phone
 * number enumeration attacks when this moves to a real backend.
 *
 * localStorage check is device-local only. A user who onboarded on a
 * different device will not be found. Replace with an API call to a
 * users table when backend is available. The function signature stays
 * the same — components only receive a boolean.
 */
export async function doesUserExist(
  phoneNumber: string
): Promise<boolean> {
  const user = await lookupUserByPhone(phoneNumber);
  return user !== null;
}

// ─── Profile Updates ────────────────────────────────────────

/**
 * Update name/pronunciation for an existing user in both the users table
 * and the active session. When migrating to a backend this becomes a PATCH.
 */
export async function updateUser(
  phoneNumber: string,
  updates: Partial<Pick<User, "name" | "pronunciation">>
): Promise<void> {
  const users = (await storage.get<User[]>(USERS_TABLE_KEY)) ?? [];
  const idx = users.findIndex(u => u.phoneNumber === phoneNumber);
  if (idx >= 0) {
    users[idx] = { ...users[idx], ...updates };
    await storage.set(USERS_TABLE_KEY, users);
  }
  const session = await getSession();
  if (session.isAuthenticated && session.user) {
    await storage.set<AuthState>(AUTH_KEY, {
      isAuthenticated: true,
      user: { ...session.user, ...updates },
    });
  }
}

// ─── Account Deletion ───────────────────────────────────────

/**
 * Remove a user from the local users table and clear their session.
 * When migrating to a backend, this becomes a DELETE /api/users/:id call.
 */
export async function deleteAccount(phoneNumber: string): Promise<void> {
  const users = (await storage.get<User[]>(USERS_TABLE_KEY)) ?? [];
  const filtered = users.filter(u => u.phoneNumber !== phoneNumber);
  await storage.set(USERS_TABLE_KEY, filtered);
  await signOut();
}
