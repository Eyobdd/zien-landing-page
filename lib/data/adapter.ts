import { StorageAdapter } from "./types";

/**
 * localStorage implementation of StorageAdapter.
 *
 * SWAP POINT: Replace this file's export with a Supabase/Firebase/API
 * adapter and everything upstream continues to work unchanged.
 */
export const storage: StorageAdapter = {

  async get<T>(key: string): Promise<T | null> {
    try {
      const raw = localStorage.getItem(key);
      if (raw === null) return null;
      return JSON.parse(raw) as T;
    } catch {
      return null;
    }
  },

  async set<T>(key: string, value: T): Promise<void> {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (err) {
      console.error(`[storage] Failed to write key "${key}"`, err);
    }
  },

  async remove(key: string): Promise<void> {
    localStorage.removeItem(key);
  },

  async list(prefix: string): Promise<string[]> {
    const keys: string[] = [];
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key?.startsWith(prefix)) keys.push(key);
    }
    return keys;
  },
};
