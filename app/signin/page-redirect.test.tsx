import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor, act } from '@testing-library/react';
import SignInPage from '@/app/signin/page';

/**
 * TypewriterText splits text across per-character <span> elements, so
 * screen.getByText() can't match it. This helper checks raw textContent.
 */
function bodyContainsText(text: string): boolean {
    return document.body.textContent?.includes(text) ?? false;
}

// Mock doesUserExist to control redirect behavior
const mockDoesUserExist = vi.fn();
vi.mock('@/lib/data/auth', () => ({
    doesUserExist: (...args: unknown[]) => mockDoesUserExist(...args),
}));

// Mock useAuth
const mockSignIn = vi.fn();
vi.mock('@/context/AuthContext', () => ({
    useAuth: () => ({
        isAuthenticated: false,
        loading: false,
        user: null,
        signIn: mockSignIn,
        signOut: vi.fn(),
    }),
    AuthGuard: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}));

// Mock phone verification
const mockSendCode = vi.fn();
const mockVerifyCode = vi.fn();
vi.mock('@/hooks/usePhoneVerification', () => ({
    usePhoneVerification: () => ({
        sendCode: mockSendCode,
        verifyCode: mockVerifyCode,
    }),
}));

describe('signin redirect scene', () => {
    beforeEach(() => {
        vi.clearAllMocks();
        mockDoesUserExist.mockResolvedValue(false); // User doesn't exist
        mockSendCode.mockResolvedValue(undefined);
    });

    it('renders TypewriterText for beat 1', async () => {
        render(<SignInPage />);
        
        // Enter a phone number
        const input = screen.getByPlaceholderText('(555) 000-0000');
        fireEvent.change(input, { target: { value: '5551234567' } });
        
        // Submit the form
        const submitBtn = screen.getByText('Send code →');
        await act(async () => { fireEvent.click(submitBtn); });
        
        // Wait for redirect scene to appear (TypewriterText renders per-character spans)
        await waitFor(() => {
            expect(bodyContainsText("We haven't met yet.")).toBe(true);
        });
    });

    it('renders TypewriterText for beat 2 after delay', async () => {
        render(<SignInPage />);
        
        const input = screen.getByPlaceholderText('(555) 000-0000');
        fireEvent.change(input, { target: { value: '5551234567' } });
        
        const submitBtn = screen.getByText('Send code →');
        await act(async () => { fireEvent.click(submitBtn); });
        
        // Wait for beat 1
        await waitFor(() => {
            expect(bodyContainsText("We haven't met yet.")).toBe(true);
        });
        
        // Wait for beat 2 (appears after beat 1 typewriter completes via onComplete)
        await waitFor(() => {
            expect(bodyContainsText("Let's fix that.")).toBe(true);
        }, { timeout: 5000 });
    });

    it('shows buttons after typewriter completes', async () => {
        render(<SignInPage />);
        
        const input = screen.getByPlaceholderText('(555) 000-0000');
        fireEvent.change(input, { target: { value: '5551234567' } });
        
        const submitBtn = screen.getByText('Send code →');
        await act(async () => { fireEvent.click(submitBtn); });
        
        // Wait for redirect scene
        await waitFor(() => {
            expect(bodyContainsText("We haven't met yet.")).toBe(true);
        });
        
        // Wait for buttons to appear (after both typewriters complete via onComplete)
        await waitFor(() => {
            expect(screen.getByText('Try a different number')).toBeInTheDocument();
            expect(screen.getByText(/Set up my account/i)).toBeInTheDocument();
        }, { timeout: 6000 });
    });
});
