import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, act, waitFor } from '@testing-library/react';
import React from 'react';
import { Screen10 } from '@/app/onboarding/screens/Screen10';
import { OnboardingProvider } from '@/context/OnboardingContext';

// Mock hooks
const mockVerifyCode = vi.fn();
const mockSetPhoneVerified = vi.fn();

vi.mock('@/hooks/usePhoneVerification', () => ({
    usePhoneVerification: () => ({
        verifyCode: mockVerifyCode,
    }),
}));

vi.mock('@/context/OnboardingContext', () => ({
    useOnboarding: () => ({
        name: 'TestUser',
        pronunciation: 'test-user',
        phoneNumber: '+12125551234',
        setPhoneVerified: mockSetPhoneVerified,
    }),
    OnboardingProvider: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}));

const mockSignIn = vi.fn();
vi.mock('@/context/AuthContext', () => ({
    useAuth: () => ({
        isAuthenticated: false,
        loading: false,
        user: null,
        signIn: mockSignIn,
        signOut: vi.fn(),
    }),
}));

const mockRegisterUser = vi.fn().mockResolvedValue(undefined);
vi.mock('@/lib/data/auth', () => ({
    registerUser: (...args: unknown[]) => mockRegisterUser(...args),
}));

// Mock PinInput to capture onChange and allow setting value
vi.mock('@/components/ui/PinInput', () => ({
    PinInput: ({ value, onChange, onComplete, error }: { value: string; onChange: (v: string) => void; onComplete?: (v: string) => void; error?: boolean }) => (
        <div data-testid="pin-input-mock">
            <input
                data-testid="pin-input-field"
                value={value}
                onChange={(e) => onChange(e.target.value)}
                onKeyDown={(e) => {
                    if (e.key === 'Enter' && value.length === 6 && onComplete) {
                        onComplete(value);
                    }
                }}
            />
            {error && <span data-testid="pin-error">Error</span>}
        </div>
    ),
}));

describe('Screen10', () => {
    const mockOnNext = vi.fn();

    beforeEach(() => {
        vi.useFakeTimers();
        mockVerifyCode.mockClear();
        mockSetPhoneVerified.mockClear();
        mockSignIn.mockClear();
        mockOnNext.mockClear();
        mockRegisterUser.mockClear();
        mockVerifyCode.mockResolvedValue({ success: true });
    });

    afterEach(() => {
        vi.useRealTimers();
    });

    it('renders verification screen', () => {
        render(<Screen10 onNext={mockOnNext} />);
        expect(screen.getByText('Enter the code we texted you.')).toBeInTheDocument();
    });

    it('verify button is disabled when code incomplete', () => {
        render(<Screen10 onNext={mockOnNext} />);
        const verifyBtn = screen.getByText('Verify →');
        expect(verifyBtn.closest('button')).toBeDisabled();
    });

    it('calls handleVerify with valid code and succeeds', async () => {
        render(<Screen10 onNext={mockOnNext} />);
        const input = screen.getByTestId('pin-input-field');
        
        // Enter 6 digits
        fireEvent.change(input, { target: { value: '123456' } });
        
        // Click verify button
        const verifyBtn = screen.getByText('Verify →');
        await act(async () => { fireEvent.click(verifyBtn); });
        
        expect(mockVerifyCode).toHaveBeenCalledWith('123456');
        expect(mockSetPhoneVerified).toHaveBeenCalledWith(true);
        expect(mockRegisterUser).toHaveBeenCalledWith({ name: 'TestUser', pronunciation: 'test-user', phoneNumber: '+12125551234' });
        expect(mockSignIn).toHaveBeenCalledWith({ name: 'TestUser', pronunciation: 'test-user', phoneNumber: '+12125551234' });
        expect(mockOnNext).toHaveBeenCalled();
    });

    it('shows error on invalid code (success: false)', async () => {
        mockVerifyCode.mockResolvedValueOnce({ success: false });
        render(<Screen10 onNext={mockOnNext} />);
        const input = screen.getByTestId('pin-input-field');
        
        fireEvent.change(input, { target: { value: '123456' } });
        const verifyBtn = screen.getByText('Verify →');
        await act(async () => { fireEvent.click(verifyBtn); });
        
        expect(screen.getByText('Invalid code. Try again.')).toBeInTheDocument();
        expect(mockOnNext).not.toHaveBeenCalled();
    });

    it('shows network error on verify failure', async () => {
        mockVerifyCode.mockRejectedValueOnce(new Error('Network error'));
        render(<Screen10 onNext={mockOnNext} />);
        const input = screen.getByTestId('pin-input-field');
        
        fireEvent.change(input, { target: { value: '123456' } });
        const verifyBtn = screen.getByText('Verify →');
        await act(async () => { fireEvent.click(verifyBtn); });
        
        expect(screen.getByText('Verification failed. Please try again.')).toBeInTheDocument();
    });

    it('does not call verify when code is less than 6 digits', async () => {
        render(<Screen10 onNext={mockOnNext} />);
        const input = screen.getByTestId('pin-input-field');
        
        fireEvent.change(input, { target: { value: '123' } });
        const verifyBtn = screen.getByText('Verify →');
        await act(async () => { fireEvent.click(verifyBtn); });
        
        expect(mockVerifyCode).not.toHaveBeenCalled();
    });

    it('renders with skipAnimation true', () => {
        render(<Screen10 onNext={mockOnNext} skipAnimation />);
        expect(screen.getByText('Enter the code we texted you.')).toBeInTheDocument();
    });
});

import { afterEach } from 'vitest';
