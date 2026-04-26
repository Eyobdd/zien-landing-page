import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, waitFor, act } from '@testing-library/react';
import React from 'react';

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

const mockVerifyCode = vi.fn().mockResolvedValue({ success: true });
const mockSendCode = vi.fn().mockResolvedValue(undefined);
vi.mock('@/hooks/usePhoneVerification', () => ({
    usePhoneVerification: () => ({
        sendCode: mockSendCode,
        verifyCode: mockVerifyCode,
    }),
}));

// Capture the onComplete prop from PinInput so we can invoke it directly
let capturedOnComplete: ((val: string) => void) | undefined;
let capturedOnChange: ((val: string) => void) | undefined;
vi.mock('@/components/ui/PinInput', () => ({
    PinInput: (props: { value: string; onChange: (v: string) => void; onComplete?: (v: string) => void; error?: boolean; length?: number }) => {
        capturedOnComplete = props.onComplete;
        capturedOnChange = props.onChange;
        return React.createElement('input', {
            'data-testid': 'mock-pin',
            value: props.value,
            onChange: (e: React.ChangeEvent<HTMLInputElement>) => props.onChange(e.target.value),
        });
    },
}));

import { PinVerifyForm } from '@/components/forms/PinVerifyForm';

describe('PinVerifyForm', () => {
    beforeEach(() => {
        vi.clearAllMocks();
        capturedOnComplete = undefined;
        capturedOnChange = undefined;
    });

    it('renders verify button', () => {
        render(<PinVerifyForm phone="+12125551234" onSuccess={vi.fn()} />);
        expect(screen.getByText('Verify →')).toBeInTheDocument();
    });

    it('shows cooldown text on resend button', () => {
        render(<PinVerifyForm phone="+12125551234" onSuccess={vi.fn()} />);
        expect(screen.getByText(/Resend code \(\d+s\)/)).toBeInTheDocument();
    });

    it('verify button is disabled when code is incomplete', () => {
        render(<PinVerifyForm phone="+12125551234" onSuccess={vi.fn()} />);
        const btn = screen.getByText('Verify →').closest('button')!;
        expect(btn).toBeDisabled();
    });

    it('renders with skipAnimation', () => {
        render(<PinVerifyForm phone="+12125551234" onSuccess={vi.fn()} skipAnimation />);
        expect(screen.getByText('Verify →')).toBeInTheDocument();
    });

    it('calls onSuccess when onComplete triggers with valid code', async () => {
        const onSuccess = vi.fn();
        mockVerifyCode.mockResolvedValueOnce({ success: true });
        render(<PinVerifyForm phone="+12125551234" onSuccess={onSuccess} />);
        // Simulate PinInput completing with 6 digits
        capturedOnComplete?.('123456');
        await waitFor(() => expect(onSuccess).toHaveBeenCalled());
    });

    it('shows error when code is invalid', async () => {
        mockVerifyCode.mockResolvedValueOnce({ success: false });
        render(<PinVerifyForm phone="+12125551234" onSuccess={vi.fn()} />);
        capturedOnComplete?.('000000');
        await waitFor(() => expect(screen.getByText('Invalid code. Try again.')).toBeInTheDocument());
    });

    it('shows network error when verifyCode throws', async () => {
        mockVerifyCode.mockRejectedValueOnce(new Error('net'));
        render(<PinVerifyForm phone="+12125551234" onSuccess={vi.fn()} />);
        capturedOnComplete?.('999999');
        await waitFor(() => expect(screen.getByText('Verification failed. Please try again.')).toBeInTheDocument());
    });

    it('resend button is disabled during cooldown', () => {
        render(<PinVerifyForm phone="+12125551234" onSuccess={vi.fn()} />);
        const resendBtn = screen.getByText(/Resend code/).closest('button')!;
        expect(resendBtn).toBeDisabled();
    });

    it('renders with onResend callback prop', () => {
        const onResend = vi.fn();
        render(<PinVerifyForm phone="+12125551234" onSuccess={vi.fn()} onResend={onResend} />);
        expect(screen.getByText(/Resend code/)).toBeInTheDocument();
    });

    it('onChange updates pin state', () => {
        render(<PinVerifyForm phone="+12125551234" onSuccess={vi.fn()} />);
        // Trigger onChange via captured callback
        capturedOnChange?.('123');
        // Just verify the component doesn't crash
        expect(screen.getByText('Verify →')).toBeInTheDocument();
    });

    it('cooldown decrements over time', async () => {
        vi.useFakeTimers({ shouldAdvanceTime: true });
        try {
            render(<PinVerifyForm phone="+12125551234" onSuccess={vi.fn()} />);
            // Initially shows 30s
            expect(screen.getByText(/Resend code \(30s\)/)).toBeInTheDocument();
            // Advance 3 seconds
            await act(async () => { vi.advanceTimersByTime(3000); });
            expect(screen.getByText(/Resend code \(27s\)/)).toBeInTheDocument();
        } finally {
            vi.useRealTimers();
        }
    });

    it('resend button works after cooldown expires', async () => {
        vi.useFakeTimers({ shouldAdvanceTime: true });
        const onResend = vi.fn();
        mockSendCode.mockResolvedValue(undefined);
        try {
            render(<PinVerifyForm phone="+12125551234" onSuccess={vi.fn()} onResend={onResend} />);
            // Advance past 30s cooldown
            await act(async () => { vi.advanceTimersByTime(31000); });
            await waitFor(() => expect(screen.getByText('Resend code')).toBeInTheDocument());
            const resendBtn = screen.getByText('Resend code').closest('button')!;
            expect(resendBtn).not.toBeDisabled();
            await act(async () => { fireEvent.click(resendBtn); });
            expect(mockSendCode).toHaveBeenCalledWith('+12125551234');
            await waitFor(() => expect(onResend).toHaveBeenCalled());
        } finally {
            vi.useRealTimers();
        }
    });

    it('shows network error when sendCode throws during resend', async () => {
        vi.useFakeTimers({ shouldAdvanceTime: true });
        mockSendCode.mockRejectedValue(new Error('network'));
        try {
            render(<PinVerifyForm phone="+12125551234" onSuccess={vi.fn()} />);
            await act(async () => { vi.advanceTimersByTime(31000); });
            await waitFor(() => expect(screen.getByText('Resend code')).toBeInTheDocument());
            const resendBtn = screen.getByText('Resend code').closest('button')!;
            await act(async () => { fireEvent.click(resendBtn); });
            await waitFor(() => expect(screen.getByText('Failed to resend code.')).toBeInTheDocument());
        } finally {
            vi.useRealTimers();
        }
    });
});
