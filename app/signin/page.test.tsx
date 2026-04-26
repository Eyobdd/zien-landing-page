import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import React from 'react';

const pushMock = vi.fn();
const replaceMock = vi.fn();
vi.mock('next/navigation', () => ({
    useRouter: () => ({ push: pushMock, replace: replaceMock, back: vi.fn(), prefetch: vi.fn() }),
    usePathname: () => '/signin',
}));

vi.mock('framer-motion', async () => {
    const React = await import('react');
    const MotionProxy = new Proxy({}, {
        get: (_target: object, prop: string) => {
            return React.forwardRef(function MotionComponent(props: Record<string, unknown>, ref: React.Ref<HTMLElement>) {
                const filtered: Record<string, unknown> = {};
                for (const [k, v] of Object.entries(props)) {
                    if (!['initial', 'animate', 'exit', 'transition', 'whileHover', 'whileTap', 'whileFocus', 'variants', 'layout', 'layoutId'].includes(k)) {
                        filtered[k] = v;
                    }
                }
                return React.createElement(prop, { ...filtered, ref } as React.HTMLAttributes<HTMLElement>);
            });
        },
    });
    return {
        motion: MotionProxy,
        AnimatePresence: ({ children }: { children: React.ReactNode }) => children,
    };
});

vi.mock('@/context/AuthContext', () => ({
    useAuth: () => ({
        isAuthenticated: false,
        loading: false,
        user: null,
        signIn: vi.fn(),
        signOut: vi.fn(),
    }),
}));

vi.mock('@/hooks/usePhoneVerification', () => ({
    usePhoneVerification: () => ({
        sendCode: vi.fn().mockResolvedValue(undefined),
        verifyCode: vi.fn().mockResolvedValue({ success: true }),
    }),
}));

vi.mock('@/lib/phoneValidation', () => ({
    validatePhone: vi.fn().mockResolvedValue(null),
}));

// Mock doesUserExist — default: user exists (normal sign-in flow)
const mockDoesUserExist = vi.fn();
vi.mock('@/lib/data/auth', () => ({
    doesUserExist: (...args: unknown[]) => mockDoesUserExist(...args),
}));

// Mock TypewriterText to render instantly in tests and fire onComplete
vi.mock('@/components/ui/TypewriterText', () => ({
    TypewriterText: ({ text, onComplete }: { text: string; onComplete?: () => void }) => {
        React.useEffect(() => { onComplete?.(); }, [onComplete]);
        return <span>{text}</span>;
    },
}));

import SignInPage from '@/app/signin/page';

describe('SignInPage', () => {
    beforeEach(() => {
        pushMock.mockClear();
        replaceMock.mockClear();
        vi.clearAllMocks();
        // Default: user exists → normal sign-in flow
        mockDoesUserExist.mockResolvedValue(true);
    });

    it('renders the phone step initially', () => {
        render(<SignInPage />);
        expect(screen.getByText('Welcome back.')).toBeInTheDocument();
        expect(screen.getByText('Enter your phone number to sign in.')).toBeInTheDocument();
    });

    it('renders the back button', () => {
        render(<SignInPage />);
        expect(screen.getByText('← Back')).toBeInTheDocument();
    });

    it('navigates to / when back is clicked on phone step', () => {
        render(<SignInPage />);
        fireEvent.click(screen.getByText('← Back'));
        expect(pushMock).toHaveBeenCalledWith('/');
    });

    it('transitions to verify step after phone submit (user exists)', async () => {
        render(<SignInPage />);
        const phoneInput = screen.getByPlaceholderText('(555) 000-0000');
        fireEvent.change(phoneInput, { target: { value: '2125551234' } });
        const sendBtn = screen.getByText('Send code →');
        fireEvent.click(sendBtn);
        await waitFor(() => expect(screen.getByText('Enter the code we texted you.')).toBeInTheDocument());
    });

    it('back on verify step goes back to phone step', async () => {
        render(<SignInPage />);
        const phoneInput = screen.getByPlaceholderText('(555) 000-0000');
        fireEvent.change(phoneInput, { target: { value: '2125551234' } });
        fireEvent.click(screen.getByText('Send code →'));
        await waitFor(() => expect(screen.getByText('Enter the code we texted you.')).toBeInTheDocument());
        fireEvent.click(screen.getByText('← Back'));
        await waitFor(() => expect(screen.getByText('Welcome back.')).toBeInTheDocument());
    });

    describe('redirect scene (user not found)', () => {
        beforeEach(() => {
            mockDoesUserExist.mockResolvedValue(false);
        });

        it('shows redirect scene when user does not exist', async () => {
            render(<SignInPage />);
            const phoneInput = screen.getByPlaceholderText('(555) 000-0000');
            fireEvent.change(phoneInput, { target: { value: '2125551234' } });
            fireEvent.click(screen.getByText('Send code →'));
            await waitFor(() => expect(screen.getByText("We haven't met yet.")).toBeInTheDocument());
            await waitFor(() => {
                expect(screen.getByText("Let's fix that.")).toBeInTheDocument();
                expect(screen.getByText('Try a different number')).toBeInTheDocument();
                expect(screen.getByText('Set up my account →')).toBeInTheDocument();
            });
        });

        it('"Try a different number" returns to phone form', async () => {
            render(<SignInPage />);
            const phoneInput = screen.getByPlaceholderText('(555) 000-0000');
            fireEvent.change(phoneInput, { target: { value: '2125551234' } });
            fireEvent.click(screen.getByText('Send code →'));
            await waitFor(() => expect(screen.getByText('Try a different number')).toBeInTheDocument());
            fireEvent.click(screen.getByText('Try a different number'));
            await waitFor(() => expect(screen.getByText('Enter your phone number to sign in.')).toBeInTheDocument());
        });

        it('"Set up my account" navigates to /onboarding?from=signin', async () => {
            render(<SignInPage />);
            const phoneInput = screen.getByPlaceholderText('(555) 000-0000');
            fireEvent.change(phoneInput, { target: { value: '2125551234' } });
            fireEvent.click(screen.getByText('Send code →'));
            await waitFor(() => expect(screen.getByText('Set up my account →')).toBeInTheDocument());
            fireEvent.click(screen.getByText('Set up my account →'));
            expect(pushMock).toHaveBeenCalledWith('/onboarding?from=signin');
        });
    });
});
