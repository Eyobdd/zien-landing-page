import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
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

const mockSendCode = vi.fn().mockResolvedValue(undefined);
vi.mock('@/hooks/usePhoneVerification', () => ({
    usePhoneVerification: () => ({
        sendCode: mockSendCode,
        verifyCode: vi.fn(),
    }),
}));

vi.mock('@/lib/phoneValidation', () => ({
    validatePhone: vi.fn().mockResolvedValue(null),
}));

import { PhoneForm } from '@/components/forms/PhoneForm';

describe('PhoneForm', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it('renders phone input and send button', () => {
        render(<PhoneForm onSubmit={vi.fn()} />);
        expect(screen.getByText('Phone number')).toBeInTheDocument();
        expect(screen.getByText('Send code →')).toBeInTheDocument();
    });

    it('send button is disabled when input is empty', () => {
        render(<PhoneForm onSubmit={vi.fn()} />);
        const btn = screen.getByText('Send code →').closest('button')!;
        expect(btn).toBeDisabled();
    });

    it('calls onSubmit after successful send', async () => {
        const onSubmit = vi.fn();
        render(<PhoneForm onSubmit={onSubmit} initialValue="2125551234" />);
        const btn = screen.getByText('Send code →');
        fireEvent.click(btn);
        await waitFor(() => expect(onSubmit).toHaveBeenCalledWith('2125551234'));
    });

    it('shows error when sendCode fails', async () => {
        mockSendCode.mockRejectedValueOnce(new Error('fail'));
        render(<PhoneForm onSubmit={vi.fn()} initialValue="2125551234" />);
        fireEvent.click(screen.getByText('Send code →'));
        await waitFor(() => expect(screen.getByText('Failed to send code. Please try again.')).toBeInTheDocument());
    });

    it('renders with skipAnimation', () => {
        render(<PhoneForm onSubmit={vi.fn()} skipAnimation />);
        expect(screen.getByText('Phone number')).toBeInTheDocument();
    });
});
