'use client';

import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';

interface AuthGuardProps {
    children: React.ReactNode;
    /** Redirect to / if not authenticated */
    requireAuth?: boolean;
    /** Redirect to /home if already authenticated */
    publicOnly?: boolean;
}

export function AuthGuard({ children, requireAuth, publicOnly }: AuthGuardProps) {
    const { isAuthenticated, loading } = useAuth();
    const router = useRouter();

    useEffect(() => {
        if (loading) return;
        if (requireAuth && !isAuthenticated) {
            router.replace('/');
        }
        if (publicOnly && isAuthenticated) {
            router.replace('/home');
        }
    }, [isAuthenticated, loading, requireAuth, publicOnly, router]);

    // Wait for session to load before making any rendering decisions
    if (loading) return null;

    // Block rendering while redirecting
    if (requireAuth && !isAuthenticated) return null;
    if (publicOnly && isAuthenticated) return null;

    return <>{children}</>;
}
