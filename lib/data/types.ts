// ─── Core Entities ───────────────────────────────────────────

export interface User {
  name: string;
  pronunciation: string;
  phoneNumber: string;
}

export interface AuthState {
  isAuthenticated: boolean;
  user: User | null;
}

export interface Todo {
  id: string;
  text: string;
  completed: boolean;
}

export interface CallStatus {
  date: string;          // "YYYY-MM-DD"
  completed: boolean;
}

// ─── Adapter Interface ──────────────────────────────────────
// This is the swap point. localStorage now, cloud DB later.
// Every method is async by contract.

export interface StorageAdapter {
  get<T>(key: string): Promise<T | null>;
  set<T>(key: string, value: T): Promise<void>;
  remove(key: string): Promise<void>;
  /** List keys matching a prefix (for date-based keys) */
  list(prefix: string): Promise<string[]>;
}
