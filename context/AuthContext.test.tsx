import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, act, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import React from 'react';

// Mock data layer before importing AuthContext
const mockGetSession = vi.fn();
const mockSignIn = vi.fn();
const mockSignOut = vi.fn();
const mockUpdateUser = vi.fn();

vi.mock('@/lib/data/auth', () => ({
    getSession: (...args: unknown[]) => mockGetSession(...args),
    signIn: (...args: unknown[]) => mockSignIn(...args),
    signOut: (...args: unknown[]) => mockSignOut(...args),
    updateUser: (...args: unknown[]) => mockUpdateUser(...args),
}));

import { AuthProvider, useAuth } from '@/context/AuthContext';

// Helper component that exposes auth context values for testing
function AuthConsumer() {
    const { isAuthenticated, user, loading, signIn, signOut, updateUser } = useAuth();
    return (
        <div>
            <span data-testid="loading">{String(loading)}</span>
            <span data-testid="auth-status">{isAuthenticated ? 'authenticated' : 'unauthenticated'}</span>
            <span data-testid="user-name">{user?.name ?? 'none'}</span>
            <button onClick={() => signIn({ name: 'Test User', pronunciation: 'test-yoo-zer', phoneNumber: '+11234567890' })}>Sign In</button>
            <button onClick={signOut}>Sign Out</button>
            <button onClick={() => updateUser({ name: 'Updated Name' })}>Update Name</button>
        </div>
    );
}

describe('AuthContext', () => {
    beforeEach(() => {
        vi.clearAllMocks();
        mockGetSession.mockResolvedValue({ isAuthenticated: false, user: null });
        mockSignIn.mockResolvedValue(undefined);
        mockSignOut.mockResolvedValue(undefined);
        mockUpdateUser.mockResolvedValue(undefined);
    });

    it('defaults to unauthenticated when storage is empty', async () => {
        render(
            <AuthProvider>
                <AuthConsumer />
            </AuthProvider>
        );
        await waitFor(() => {
            expect(screen.getByTestId('loading').textContent).toBe('false');
        });
        expect(screen.getByTestId('auth-status').textContent).toBe('unauthenticated');
        expect(screen.getByTestId('user-name').textContent).toBe('none');
    });

    it('restores authenticated state from storage', async () => {
        mockGetSession.mockResolvedValue({
            isAuthenticated: true,
            user: { name: 'Saved User', pronunciation: '', phoneNumber: '+11234567890' },
        });

        render(
            <AuthProvider>
                <AuthConsumer />
            </AuthProvider>
        );
        await waitFor(() => {
            expect(screen.getByTestId('loading').textContent).toBe('false');
        });
        expect(screen.getByTestId('auth-status').textContent).toBe('authenticated');
        expect(screen.getByTestId('user-name').textContent).toBe('Saved User');
    });

    it('signIn sets authenticated state and persists via data layer', async () => {
        const user = userEvent.setup();
        render(
            <AuthProvider>
                <AuthConsumer />
            </AuthProvider>
        );
        await waitFor(() => {
            expect(screen.getByTestId('loading').textContent).toBe('false');
        });

        await user.click(screen.getByText('Sign In'));

        expect(screen.getByTestId('auth-status').textContent).toBe('authenticated');
        expect(screen.getByTestId('user-name').textContent).toBe('Test User');
        expect(mockSignIn).toHaveBeenCalledWith({
            name: 'Test User',
            pronunciation: 'test-yoo-zer',
            phoneNumber: '+11234567890',
        });
    });

    it('signOut clears authenticated state via data layer', async () => {
        const user = userEvent.setup();
        render(
            <AuthProvider>
                <AuthConsumer />
            </AuthProvider>
        );
        await waitFor(() => {
            expect(screen.getByTestId('loading').textContent).toBe('false');
        });

        // Sign in first
        await user.click(screen.getByText('Sign In'));
        expect(screen.getByTestId('auth-status').textContent).toBe('authenticated');

        // Sign out
        await user.click(screen.getByText('Sign Out'));
        expect(screen.getByTestId('auth-status').textContent).toBe('unauthenticated');
        expect(mockSignOut).toHaveBeenCalled();
    });

    it('signIn calls data layer signIn which handles both keys', async () => {
        const user = userEvent.setup();
        render(
            <AuthProvider>
                <AuthConsumer />
            </AuthProvider>
        );
        await waitFor(() => {
            expect(screen.getByTestId('loading').textContent).toBe('false');
        });

        await user.click(screen.getByText('Sign In'));
        expect(mockSignIn).toHaveBeenCalledTimes(1);
    });

    it('signOut calls data layer signOut which handles both keys', async () => {
        const user = userEvent.setup();
        render(
            <AuthProvider>
                <AuthConsumer />
            </AuthProvider>
        );
        await waitFor(() => {
            expect(screen.getByTestId('loading').textContent).toBe('false');
        });

        await user.click(screen.getByText('Sign In'));
        await user.click(screen.getByText('Sign Out'));
        expect(mockSignOut).toHaveBeenCalledTimes(1);
    });

    it('updateUser updates name in state and calls data layer', async () => {
        const user = userEvent.setup();
        mockGetSession
            .mockResolvedValueOnce({ isAuthenticated: false, user: null })
            .mockResolvedValueOnce({
                isAuthenticated: true,
                user: { name: 'Test User', pronunciation: 'test-yoo-zer', phoneNumber: '+11234567890' },
            });
        render(
            <AuthProvider>
                <AuthConsumer />
            </AuthProvider>
        );
        await waitFor(() => {
            expect(screen.getByTestId('loading').textContent).toBe('false');
        });
        await user.click(screen.getByText('Sign In'));
        expect(screen.getByTestId('user-name').textContent).toBe('Test User');

        await act(async () => { await user.click(screen.getByText('Update Name')); });
        expect(screen.getByTestId('user-name').textContent).toBe('Updated Name');
        expect(mockUpdateUser).toHaveBeenCalledWith('+11234567890', { name: 'Updated Name' });
    });

    it('throws when useAuth is used outside provider', () => {
        const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
        function Bare() { useAuth(); return null; }
        expect(() => render(<Bare />)).toThrow('useAuth must be used within an AuthProvider');
        spy.mockRestore();
    });
});
