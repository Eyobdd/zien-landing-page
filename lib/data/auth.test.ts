import { describe, it, expect, beforeEach } from 'vitest';
import { getSession, signIn, signOut, hasEverUsedApp, doesUserExist, registerUser, updateUser } from '@/lib/data/auth';
import * as authModule from '@/lib/data/auth';

// Use real localStorage to test actual behavior
describe('auth data layer', () => {
    beforeEach(() => {
        localStorage.clear();
    });

    describe('getSession', () => {
        it('returns unauthenticated state when storage is empty', async () => {
            const session = await getSession();
            expect(session).toEqual({ isAuthenticated: false, user: null });
        });

        it('returns stored session when valid', async () => {
            const stored = {
                isAuthenticated: true,
                user: { name: 'Alice', pronunciation: 'AL-iss', phoneNumber: '+11234567890' },
            };
            localStorage.setItem('zien_auth', JSON.stringify(stored));
            const session = await getSession();
            expect(session).toEqual(stored);
        });

        it('returns unauthenticated when stored state has isAuthenticated=false', async () => {
            localStorage.setItem('zien_auth', JSON.stringify({ isAuthenticated: false, user: null }));
            const session = await getSession();
            expect(session).toEqual({ isAuthenticated: false, user: null });
        });

        it('returns unauthenticated when stored state has no user', async () => {
            localStorage.setItem('zien_auth', JSON.stringify({ isAuthenticated: true, user: null }));
            const session = await getSession();
            expect(session).toEqual({ isAuthenticated: false, user: null });
        });
    });

    describe('signIn', () => {
        it('writes auth state and user flag', async () => {
            const user = { name: 'Bob', pronunciation: 'bob', phoneNumber: '+15551234567' };
            await signIn(user);
            const auth = JSON.parse(localStorage.getItem('zien_auth')!);
            expect(auth).toEqual({
                isAuthenticated: true,
                user,
            });
            expect(localStorage.getItem('zien_user')).toBe('"true"');
        });

        it('resolves user data from users table when available', async () => {
            const storedUser = { name: 'Bob', pronunciation: 'bob', phoneNumber: '+15551234567' };
            localStorage.setItem('zien_users', JSON.stringify([storedUser]));
            // Sign in with phone only (empty name/pronunciation)
            await signIn({ name: '', pronunciation: '', phoneNumber: '+15551234567' });
            const auth = JSON.parse(localStorage.getItem('zien_auth')!);
            expect(auth).toEqual({
                isAuthenticated: true,
                user: storedUser,
            });
        });
    });

    describe('signOut', () => {
        it('removes auth state and user flag', async () => {
            localStorage.setItem('zien_auth', JSON.stringify({ isAuthenticated: true, user: { name: 'Test', pronunciation: 'test', phoneNumber: '+1111111111' } }));
            localStorage.setItem('zien_user', '"true"');
            await signOut();
            expect(localStorage.getItem('zien_auth')).toBeNull();
            expect(localStorage.getItem('zien_user')).toBeNull();
        });
    });

    describe('hasEverUsedApp', () => {
        it('returns true when flag is "true"', async () => {
            localStorage.setItem('zien_user', '"true"');
            expect(await hasEverUsedApp()).toBe(true);
        });

        it('returns false when flag is null', async () => {
            expect(await hasEverUsedApp()).toBe(false);
        });

        it('returns false when flag is some other value', async () => {
            localStorage.setItem('zien_user', '"false"');
            expect(await hasEverUsedApp()).toBe(false);
        });
    });

    describe('registerUser', () => {
        it('stores a new user in zien_users', async () => {
            await registerUser({ name: "Eyob", pronunciation: "eye-ob", phoneNumber: "+1111111111" });
            const raw = localStorage.getItem("zien_users");
            expect(raw).not.toBeNull();
            const users = JSON.parse(raw!);
            expect(users).toHaveLength(1);
            expect(users[0]).toEqual({ name: "Eyob", pronunciation: "eye-ob", phoneNumber: "+1111111111" });
        });

        it('does not create duplicates for the same phone number', async () => {
            await registerUser({ name: "Eyob", pronunciation: "eye-ob", phoneNumber: "+1111111111" });
            await registerUser({ name: "Eyob T", pronunciation: "eye-ob", phoneNumber: "+1111111111" });
            const users = JSON.parse(localStorage.getItem("zien_users")!);
            expect(users).toHaveLength(1);
            expect(users[0].name).toBe("Eyob T");
        });

        it('stores multiple users with different phone numbers', async () => {
            await registerUser({ name: "Eyob", pronunciation: "eye-ob", phoneNumber: "+1111111111" });
            await registerUser({ name: "Alex", pronunciation: "al-ex", phoneNumber: "+2222222222" });
            const users = JSON.parse(localStorage.getItem("zien_users")!);
            expect(users).toHaveLength(2);
        });
    });

    describe('doesUserExist', () => {
        it('returns true for a registered phone number', async () => {
            await registerUser({ name: "Eyob", pronunciation: "eye-ob", phoneNumber: "+1111111111" });
            const exists = await doesUserExist("+1111111111");
            expect(exists).toBe(true);
        });

        it('returns false for an unregistered phone number', async () => {
            const exists = await doesUserExist("+9999999999");
            expect(exists).toBe(false);
        });

        it('returns true even after signOut', async () => {
            await registerUser({ name: "Eyob", pronunciation: "eye-ob", phoneNumber: "+1111111111" });
            await signIn({ name: "Eyob", pronunciation: "eye-ob", phoneNumber: "+1111111111" });
            await signOut();
            // THIS IS THE CRITICAL TEST — if this fails, the bug is confirmed
            const exists = await doesUserExist("+1111111111");
            expect(exists).toBe(true);
        });

        it('returns false for a different phone number', async () => {
            await registerUser({ name: "Eyob", pronunciation: "eye-ob", phoneNumber: "+1111111111" });
            const exists = await doesUserExist("+9999999999");
            expect(exists).toBe(false);
        });

        it('does not expose lookupUserByPhone as a public export', () => {
            expect((authModule as Record<string, unknown>)['lookupUserByPhone']).toBeUndefined();
        });
    });

    describe('signOut preserves users table', () => {
        it('clears session but preserves zien_users', async () => {
            await registerUser({ name: "Eyob", pronunciation: "eye-ob", phoneNumber: "+1111111111" });
            await signIn({ name: "Eyob", pronunciation: "eye-ob", phoneNumber: "+1111111111" });

            // Verify both keys exist before signOut
            expect(localStorage.getItem("zien_auth")).not.toBeNull();
            expect(localStorage.getItem("zien_users")).not.toBeNull();

            await signOut();

            // Session cleared, users table preserved
            expect(localStorage.getItem("zien_auth")).toBeNull();
            expect(localStorage.getItem("zien_users")).not.toBeNull();

            const users = JSON.parse(localStorage.getItem("zien_users")!);
            expect(users).toHaveLength(1);
            expect(users[0].phoneNumber).toBe("+1111111111");
        });
    });

    describe('signIn returning user', () => {
        it('populates session from users table by phone number', async () => {
            // Register and then sign out
            await registerUser({ name: "Eyob", pronunciation: "eye-ob", phoneNumber: "+1111111111" });
            await signIn({ name: "Eyob", pronunciation: "eye-ob", phoneNumber: "+1111111111" });
            await signOut();

            // Sign in again with just phone — session should get full user data
            await signIn({ name: "", pronunciation: "", phoneNumber: "+1111111111" });
            const session = await getSession();
            expect(session.isAuthenticated).toBe(true);
            expect(session.user?.name).toBe("Eyob");
            expect(session.user?.pronunciation).toBe("eye-ob");
        });
    });

    describe('updateUser', () => {
        it('updates name in users table', async () => {
            await registerUser({ name: "Alice", pronunciation: "AL-iss", phoneNumber: "+12125550001" });
            await updateUser("+12125550001", { name: "Alicia" });
            const usersRaw = localStorage.getItem('zien_users');
            const users = JSON.parse(usersRaw!);
            const u = users.find((x: { phoneNumber: string }) => x.phoneNumber === "+12125550001");
            expect(u.name).toBe("Alicia");
        });

        it('updates pronunciation in users table', async () => {
            await registerUser({ name: "Bob", pronunciation: "BOB", phoneNumber: "+12125550002" });
            await updateUser("+12125550002", { pronunciation: "bawb" });
            const usersRaw = localStorage.getItem('zien_users');
            const users = JSON.parse(usersRaw!);
            const u = users.find((x: { phoneNumber: string }) => x.phoneNumber === "+12125550002");
            expect(u.pronunciation).toBe("bawb");
        });

        it('updates active session when user is signed in', async () => {
            await registerUser({ name: "Carol", pronunciation: "KAR-ol", phoneNumber: "+12125550003" });
            await signIn({ name: "Carol", pronunciation: "KAR-ol", phoneNumber: "+12125550003" });
            await updateUser("+12125550003", { name: "Caroline" });
            const session = await getSession();
            expect(session.user?.name).toBe("Caroline");
        });

        it('does nothing for unknown phone number', async () => {
            // Should not throw — just no matching user
            await expect(updateUser("+10000000000", { name: "Ghost" })).resolves.toBeUndefined();
        });
    });
});
