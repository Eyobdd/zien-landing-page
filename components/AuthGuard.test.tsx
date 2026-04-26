import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import React from 'react';

// Mock next/navigation before imports
const mockPush = vi.fn();
const mockReplace = vi.fn();
vi.mock('next/navigation', () => ({
    useRouter: () => ({
        push: mockPush,
        replace: mockReplace,
        back: vi.fn(),
        prefetch: vi.fn(),
    }),
    usePathname: () => '/',
    useSearchParams: () => new URLSearchParams(),
    redirect: vi.fn(),
}));

// Mock data layer
const mockGetSession = vi.fn();
vi.mock('@/lib/data/auth', () => ({
    getSession: (...args: unknown[]) => mockGetSession(...args),
    signIn: vi.fn().mockResolvedValue(undefined),
    signOut: vi.fn().mockResolvedValue(undefined),
}));

import { AuthProvider } from '@/context/AuthContext';
import { AuthGuard } from '@/components/AuthGuard';

function renderWithAuth(ui: React.ReactElement, authenticated = false) {
    if (authenticated) {
        mockGetSession.mockResolvedValue({
            isAuthenticated: true,
            user: { name: 'Test', pronunciation: '', phoneNumber: '+11234567890' },
        });
    } else {
        mockGetSession.mockResolvedValue({ isAuthenticated: false, user: null });
    }
    return render(<AuthProvider>{ui}</AuthProvider>);
}

describe('AuthGuard', () => {
    beforeEach(() => {
        vi.clearAllMocks();
        mockGetSession.mockResolvedValue({ isAuthenticated: false, user: null });
    });

    describe('requireAuth', () => {
        it('renders children when authenticated', async () => {
            renderWithAuth(
                <AuthGuard requireAuth>
                    <div>Protected Content</div>
                </AuthGuard>,
                true
            );
            await waitFor(() => {
                expect(screen.getByText('Protected Content')).toBeDefined();
            });
        });

        it('redirects to / when not authenticated', async () => {
            renderWithAuth(
                <AuthGuard requireAuth>
                    <div>Protected Content</div>
                </AuthGuard>,
                false
            );
            await waitFor(() => {
                expect(mockReplace).toHaveBeenCalledWith('/');
            });
            expect(screen.queryByText('Protected Content')).toBeNull();
        });
    });

    describe('publicOnly', () => {
        it('renders children when not authenticated', async () => {
            renderWithAuth(
                <AuthGuard publicOnly>
                    <div>Public Content</div>
                </AuthGuard>,
                false
            );
            await waitFor(() => {
                expect(screen.getByText('Public Content')).toBeDefined();
            });
        });

        it('redirects to /home when authenticated', async () => {
            renderWithAuth(
                <AuthGuard publicOnly>
                    <div>Public Content</div>
                </AuthGuard>,
                true
            );
            await waitFor(() => {
                expect(mockReplace).toHaveBeenCalledWith('/home');
            });
            expect(screen.queryByText('Public Content')).toBeNull();
        });
    });

    describe('no guard (passthrough)', () => {
        it('always renders children when no guard props set', async () => {
            renderWithAuth(
                <AuthGuard>
                    <div>Open Content</div>
                </AuthGuard>,
                false
            );
            await waitFor(() => {
                expect(screen.getByText('Open Content')).toBeDefined();
            });
        });
    });
});
