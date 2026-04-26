import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, act, waitFor } from '@testing-library/react';
import React from 'react';

// Mock hooks
const mockSendCode = vi.fn();
const mockSetPhoneNumber = vi.fn();
const mockDoesUserExist = vi.fn();
const mockPush = vi.fn();

vi.mock('next/navigation', () => ({
    useRouter: () => ({ push: mockPush, replace: vi.fn(), back: vi.fn(), prefetch: vi.fn() }),
    usePathname: () => '/onboarding',
}));

vi.mock('@/hooks/usePhoneVerification', () => ({
    usePhoneVerification: () => ({
        sendCode: mockSendCode,
    }),
}));

vi.mock('@/context/OnboardingContext', () => ({
    useOnboarding: () => ({
        setPhoneNumber: mockSetPhoneNumber,
        phoneNumber: '',
    }),
}));

vi.mock('@/lib/data/auth', () => ({
    doesUserExist: (...args: unknown[]) => mockDoesUserExist(...args),
}));

vi.mock('@/lib/phoneValidation', () => ({
    validatePhone: vi.fn().mockResolvedValue(null),
}));

// Mock PhoneInput to capture onKeyDown
vi.mock('@/components/ui/PhoneInput', () => ({
    PhoneInput: ({ value, onChange, onKeyDown }: { value: string; onChange: (v: string) => void; onKeyDown?: (e: React.KeyboardEvent) => void }) => (
        <input
            data-testid="phone-input-mock"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            onKeyDown={onKeyDown}
            placeholder="(555) 000-0000"
        />
    ),
}));

// Mock TypewriterText to render instantly and fire onComplete
vi.mock('@/components/ui/TypewriterText', () => ({
    TypewriterText: ({ text, onComplete }: { text: string; onComplete?: () => void }) => {
        React.useEffect(() => { onComplete?.(); }, [onComplete]);
        return <span>{text}</span>;
    },
}));

// Mock framer-motion AnimatePresence to render children directly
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

import { Screen9 } from '@/app/onboarding/screens/Screen9';

describe('Screen9', () => {
    const mockOnNext = vi.fn();

    beforeEach(() => {
        vi.useFakeTimers();
        vi.clearAllMocks();
        mockSendCode.mockResolvedValue(undefined);
        // Default: user does NOT exist → normal onboarding flow
        mockDoesUserExist.mockResolvedValue(false);
    });

    afterEach(() => {
        vi.useRealTimers();
    });

    it('renders phone input', () => {
        render(<Screen9 onNext={mockOnNext} />);
        expect(screen.getByPlaceholderText('(555) 000-0000')).toBeInTheDocument();
    });

    it('Send code button is disabled when phone empty', () => {
        render(<Screen9 onNext={mockOnNext} />);
        const sendBtn = screen.getByText('Send code →');
        expect(sendBtn.closest('button')).toBeDisabled();
    });

    it('enables Send code button when phone entered', () => {
        render(<Screen9 onNext={mockOnNext} />);
        const input = screen.getByPlaceholderText('(555) 000-0000');
        fireEvent.change(input, { target: { value: '5551234567' } });
        const sendBtn = screen.getByText('Send code →');
        expect(sendBtn.closest('button')).not.toBeDisabled();
    });

    it('calls sendCode and onNext when user does not exist', async () => {
        render(<Screen9 onNext={mockOnNext} />);
        const input = screen.getByPlaceholderText('(555) 000-0000');
        fireEvent.change(input, { target: { value: '5551234567' } });
        const sendBtn = screen.getByText('Send code →');
        await act(async () => { fireEvent.click(sendBtn); });
        expect(mockDoesUserExist).toHaveBeenCalledWith('5551234567');
        expect(mockSendCode).toHaveBeenCalledWith('5551234567');
        expect(mockSetPhoneNumber).toHaveBeenCalledWith('5551234567');
        expect(mockOnNext).toHaveBeenCalled();
    });

    it('shows error when sendCode fails', async () => {
        mockSendCode.mockRejectedValueOnce(new Error('Network error'));
        render(<Screen9 onNext={mockOnNext} />);
        const input = screen.getByPlaceholderText('(555) 000-0000');
        fireEvent.change(input, { target: { value: '5551234567' } });
        const sendBtn = screen.getByText('Send code →');
        await act(async () => { fireEvent.click(sendBtn); });
        expect(screen.getByText('Failed to send code. Please try again.')).toBeInTheDocument();
    });

    it('Enter key does not submit when skipAnimation is false', async () => {
        render(<Screen9 onNext={mockOnNext} />);
        const input = screen.getByPlaceholderText('(555) 000-0000');
        fireEvent.change(input, { target: { value: '5551234567' } });
        await act(async () => {
            fireEvent.keyDown(input, { key: 'Enter' });
        });
        // Should not submit since skipAnimation is false
        expect(mockSendCode).not.toHaveBeenCalled();
    });

    it('renders with skipAnimation true', () => {
        render(<Screen9 onNext={mockOnNext} skipAnimation />);
        expect(screen.getByPlaceholderText('(555) 000-0000')).toBeInTheDocument();
    });

    describe('redirect scene (user already exists)', () => {
        beforeEach(() => {
            vi.useRealTimers();
            mockDoesUserExist.mockResolvedValue(true);
        });

        afterEach(() => {
            vi.useFakeTimers();
        });

        it('shows redirect scene when user exists', async () => {
            render(<Screen9 onNext={mockOnNext} />);
            const input = screen.getByPlaceholderText('(555) 000-0000');
            fireEvent.change(input, { target: { value: '5551234567' } });
            await act(async () => { fireEvent.click(screen.getByText('Send code →')); });
            expect(screen.getByText('We know that number.')).toBeInTheDocument();
            await waitFor(() => {
                expect(screen.getByText('Welcome back.')).toBeInTheDocument();
                expect(screen.getByText('Try a different number')).toBeInTheDocument();
                expect(screen.getByText('Sign in →')).toBeInTheDocument();
            });
            // sendCode should NOT have been called
            expect(mockSendCode).not.toHaveBeenCalled();
            expect(mockOnNext).not.toHaveBeenCalled();
        });

        it('"Try a different number" returns to form', async () => {
            render(<Screen9 onNext={mockOnNext} />);
            const input = screen.getByPlaceholderText('(555) 000-0000');
            fireEvent.change(input, { target: { value: '5551234567' } });
            await act(async () => { fireEvent.click(screen.getByText('Send code →')); });
            await waitFor(() => expect(screen.getByText('Try a different number')).toBeInTheDocument());
            fireEvent.click(screen.getByText('Try a different number'));
            expect(screen.getByPlaceholderText('(555) 000-0000')).toBeInTheDocument();
        });

        it('"Sign in" navigates to /signin', async () => {
            render(<Screen9 onNext={mockOnNext} />);
            const input = screen.getByPlaceholderText('(555) 000-0000');
            fireEvent.change(input, { target: { value: '5551234567' } });
            await act(async () => { fireEvent.click(screen.getByText('Send code →')); });
            await waitFor(() => expect(screen.getByText('Sign in →')).toBeInTheDocument());
            fireEvent.click(screen.getByText('Sign in →'));
            expect(mockPush).toHaveBeenCalledWith('/signin');
        });
    });
});
