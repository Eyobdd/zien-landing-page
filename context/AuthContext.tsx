'use client';

import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { getSession, signIn as signInStorage, signOut as signOutStorage, updateUser as updateUserStorage } from '@/lib/data/auth';
import type { User } from '@/lib/data/types';

// ── Types ────────────────────────────────────────────────────────────────────
export interface AuthUser {
    name: string;
    pronunciation: string;
    phoneNumber: string;
}

interface AuthState {
    isAuthenticated: boolean;
    user: AuthUser | null;
}

interface AuthContextValue extends AuthState {
    loading: boolean;
    signIn: (user: AuthUser) => Promise<void>;
    signOut: () => void;
    updateUser: (updates: Partial<AuthUser>) => Promise<void>;
}

// ── Context ──────────────────────────────────────────────────────────────────
const AuthContext = createContext<AuthContextValue | null>(null);

// ── Provider ─────────────────────────────────────────────────────────────────
export function AuthProvider({ children }: { children: React.ReactNode }) {
    const [state, setState] = useState<AuthState>({ isAuthenticated: false, user: null });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        let cancelled = false;
        async function restore() {
            const session = await getSession();
            if (!cancelled) {
                setState(session);
                setLoading(false);
            }
        }
        restore();
        return () => { cancelled = true; };
    }, []);

    const signIn = useCallback(async (user: AuthUser) => {
        const next: AuthState = { isAuthenticated: true, user };
        setState(next);
        await signInStorage(user as User);
        // Read back the resolved session (signInStorage may have looked up
        // the full user record from zien_users for returning users).
        const resolved = await getSession();
        if (resolved.isAuthenticated && resolved.user) {
            setState(resolved);
        }
    }, []);

    const signOut = useCallback(() => {
        setState({ isAuthenticated: false, user: null });
        signOutStorage();
    }, []);

    const updateUser = useCallback(async (updates: Partial<AuthUser>) => {
        setState(s => s.user ? { ...s, user: { ...s.user, ...updates } } : s);
        if (state.user?.phoneNumber) {
            await updateUserStorage(state.user.phoneNumber, updates);
        }
    }, [state.user]);

    return (
        <AuthContext.Provider value={{ ...state, loading, signIn, signOut, updateUser }}>
            {children}
        </AuthContext.Provider>
    );
}

// ── Hook ─────────────────────────────────────────────────────────────────────
export function useAuth(): AuthContextValue {
    const ctx = useContext(AuthContext);
    if (!ctx) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return ctx;
}
