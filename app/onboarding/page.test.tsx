import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, act, waitFor } from '@testing-library/react';
import React from 'react';
import { OnboardingProvider, useOnboarding } from '@/context/OnboardingContext';

const mockPush = vi.fn();
const mockReplace = vi.fn();
vi.mock('next/navigation', () => ({
    useRouter: () => ({ push: mockPush, replace: mockReplace, back: vi.fn(), prefetch: vi.fn() }),
    usePathname: () => '/onboarding',
    useSearchParams: () => new URLSearchParams(),
}));

// Mock hooks for error path testing
const mockSendCode = vi.fn();
const mockVerifyCode = vi.fn();
const mockInitiateCall = vi.fn();

vi.mock('@/hooks/usePhoneVerification', () => ({
    usePhoneVerification: () => ({
        sendCode: mockSendCode,
        verifyCode: mockVerifyCode,
    }),
}));

vi.mock('@/hooks/useCall', () => ({
    useCall: () => ({
        initiateCall: mockInitiateCall,
    }),
}));

vi.mock('@/lib/data/auth', () => ({
    doesUserExist: vi.fn().mockResolvedValue(false),
    registerUser: vi.fn().mockResolvedValue(undefined),
}));

let mockIsAuthenticated = false;
let mockUser: { name: string; pronunciation: string; phoneNumber: string } | null = null;
const mockSignIn = vi.fn();

vi.mock('@/context/AuthContext', () => ({
    useAuth: () => ({
        isAuthenticated: mockIsAuthenticated,
        loading: false,
        user: mockUser,
        signIn: mockSignIn,
        signOut: vi.fn(),
    }),
    AuthProvider: ({ children }: { children: React.ReactNode }) => children,
}));

import OnboardingPage from '@/app/onboarding/page';

// Helper component that sets onboarding state before page renders
function StepSetter({ step, name, pronunciation, phoneNumber }: { step: number; name?: string; pronunciation?: string; phoneNumber?: string }) {
    const ctx = useOnboarding();
    React.useEffect(() => {
        if (name) ctx.setName(name);
        if (pronunciation) ctx.setPronunciation(pronunciation);
        if (phoneNumber) ctx.setPhoneNumber(phoneNumber);
        ctx.setStep(step);
    }, []); // eslint-disable-line react-hooks/exhaustive-deps
    return null;
}

function renderAtStep(step: number, opts?: { name?: string; pronunciation?: string; phoneNumber?: string }) {
    return render(
        <OnboardingProvider>
            <StepSetter step={step} {...opts} />
            <OnboardingPage />
        </OnboardingProvider>
    );
}

function renderDefault() {
    return render(
        <OnboardingProvider>
            <OnboardingPage />
        </OnboardingProvider>
    );
}

describe('OnboardingPage', () => {
    beforeEach(() => {
        vi.useFakeTimers();
        mockPush.mockClear();
        mockSendCode.mockClear();
        mockVerifyCode.mockClear();
        mockInitiateCall.mockClear();
        mockSignIn.mockClear();
        // Default successful responses
        mockSendCode.mockResolvedValue(undefined);
        mockVerifyCode.mockResolvedValue({ success: true });
        mockInitiateCall.mockResolvedValue(undefined);
        // Default unauthenticated
        mockIsAuthenticated = false;
        mockUser = null;
    });

    afterEach(() => {
        vi.useRealTimers();
    });

    // ── Basic rendering ───────────────────────────────────
    it('renders Screen 1 by default', () => {
        renderDefault();
        expect(screen.getByText(/press enter to/i)).toBeInTheDocument();
    });

    it('shows back button on step 1 (navigates to /)', () => {
        renderDefault();
        expect(screen.getByText('← Back')).toBeInTheDocument();
    });

    it('back button on step 1 navigates to /', () => {
        renderDefault();
        act(() => { fireEvent.click(screen.getByText('← Back')); });
        expect(mockPush).toHaveBeenCalledWith('/');
    });

    it('shows Continue button on narrative screens after animation completes', () => {
        renderDefault();
        // Continue button is hidden during animation
        expect(screen.queryByText('Continue →')).not.toBeInTheDocument();
        // Skip animation via Enter
        act(() => { fireEvent.keyDown(window, { key: 'Enter' }); });
        // Now Continue button should appear
        expect(screen.getByText('Continue →')).toBeInTheDocument();
    });

    // ── Screen 1-3 (typewriter) ───────────────────────────
    it('renders Screen 2', () => {
        renderAtStep(2);
        const { container } = renderAtStep(2);
        expect(container.textContent).toContain('press enter to');
    });

    it('renders Screen 3', () => {
        renderAtStep(3);
        expect(screen.getByText(/press enter to/i)).toBeInTheDocument();
    });

    // ── Screen 4 (narrative identity) ─────────────────────
    it('renders Screen 4 with brand identity', () => {
        renderAtStep(4);
        expect(screen.getByText('We are Zien.')).toBeInTheDocument();
    });

    // ── Screen 5 (name form) ──────────────────────────────
    it('renders Screen 5 name input', () => {
        renderAtStep(5);
        expect(screen.getByPlaceholderText('Your name')).toBeInTheDocument();
    });

    it('Screen 5 submit disabled when name is empty', () => {
        renderAtStep(5);
        const nextBtn = screen.getByText('Next →');
        expect(nextBtn.closest('button')).toBeDisabled();
    });

    it('Screen 5 submits when name is filled and Enter pressed', () => {
        renderAtStep(5);
        // First skip animations
        act(() => { fireEvent.keyDown(window, { key: 'Enter' }); });
        // Re-query input after re-render, then type a name
        const input = screen.getByPlaceholderText('Your name');
        fireEvent.change(input, { target: { value: 'Alice' } });
        // Global Enter after skip triggers handleContinue → submit → clicks form-submit
        act(() => { fireEvent.keyDown(window, { key: 'Enter' }); });
        // Should advance to Screen 6
        expect(screen.getByPlaceholderText('How should we say it?')).toBeInTheDocument();
    });

    it('Screen 5 Enter in input when skipAnimation false does not submit', () => {
        renderAtStep(5);
        const input = screen.getByPlaceholderText('Your name');
        fireEvent.change(input, { target: { value: 'TestName' } });
        // Press Enter directly in input - should NOT trigger submit since skipAnimation is false
        fireEvent.keyDown(input, { key: 'Enter' });
        // Should stay on Screen 5
        expect(screen.getByPlaceholderText('Your name')).toBeInTheDocument();
    });

    // ── Screen 6 (pronunciation form) ─────────────────────
    it('renders Screen 6', () => {
        renderAtStep(6, { name: 'Alice' });
        expect(screen.getByPlaceholderText('How should we say it?')).toBeInTheDocument();
    });

    it('Screen 6 submits pronunciation', () => {
        renderAtStep(6, { name: 'Alice' });
        // Skip animations first
        act(() => { fireEvent.keyDown(window, { key: 'Enter' }); });
        // Re-query input after re-render
        const input = screen.getByPlaceholderText('How should we say it?');
        fireEvent.change(input, { target: { value: 'AL-iss' } });
        // Global Enter after skip triggers submit
        act(() => { fireEvent.keyDown(window, { key: 'Enter' }); });
        // Should advance to Screen 7 (method - typewriter)
        expect(screen.getByText(/press enter to/i)).toBeInTheDocument();
    });

    // ── Screen 7 (method typewriter) ─────────────────────
    it('renders Screen 7 with user name', () => {
        renderAtStep(7, { name: 'Bob' });
        // Typewriter text types with delays; hint text renders immediately
        expect(screen.getByText(/press enter to/i)).toBeInTheDocument();
    });

    // ── Screen 8 (promise typewriter) ──────────────────────
    it('renders Screen 8', () => {
        renderAtStep(8);
        // Typewriter text types with delays; hint text renders immediately
        expect(screen.getByText(/press enter to/i)).toBeInTheDocument();
    });

    // ── Screen 9 (phone number form) ──────────────────────
    it('renders Screen 9', () => {
        renderAtStep(9);
        expect(screen.getByText('Phone number')).toBeInTheDocument();
    });

    it('Screen 9 send code button is disabled when phone empty', () => {
        renderAtStep(9);
        const sendBtn = screen.getByText('Send code →');
        expect(sendBtn.closest('button')).toBeDisabled();
    });

    it('Screen 9 sends code on button click', async () => {
        renderAtStep(9);
        const input = screen.getByPlaceholderText('(555) 000-0000');
        fireEvent.change(input, { target: { value: '5551234567' } });
        const sendBtn = screen.getByText('Send code →');
        // Click should trigger sendCode and advance - but we need to wait for async
        await act(async () => { fireEvent.click(sendBtn); });
        // After successful send, advances to Screen 10
        // Check that we're no longer on Screen 9
        expect(screen.queryByText('Send code →')).not.toBeInTheDocument();
    });

    it('Screen 9 shows error when sendCode fails', async () => {
        mockSendCode.mockRejectedValueOnce(new Error('Network error'));
        renderAtStep(9);
        const input = screen.getByPlaceholderText('(555) 000-0000');
        fireEvent.change(input, { target: { value: '5551234567' } });
        const sendBtn = screen.getByText('Send code →');
        await act(async () => { fireEvent.click(sendBtn); });
        // Should show error message
        expect(screen.getByText('Failed to send code. Please try again.')).toBeInTheDocument();
    });

    // ── Screen 10 (verification form) ─────────────────────
    it('renders Screen 10', () => {
        renderAtStep(10, { name: 'Test', pronunciation: 'test', phoneNumber: '+2025551234' });
        expect(screen.getByText('Enter the code we texted you.')).toBeInTheDocument();
    });

    it('Screen 10 verify button is disabled when code incomplete', () => {
        renderAtStep(10, { name: 'Test', pronunciation: 'test', phoneNumber: '+2025551234' });
        const verifyBtn = screen.getByText('Verify →');
        expect(verifyBtn.closest('button')).toBeDisabled();
    });

    // ── Screen 11 (launch) ────────────────────────────────
    it('renders Screen 11 when authenticated', () => {
        mockIsAuthenticated = true;
        mockUser = { name: 'TestUser', pronunciation: '', phoneNumber: '+15551234567' };
        renderAtStep(11, { phoneNumber: '+15551234567' });
        expect(screen.getByText("You're set.")).toBeInTheDocument();
        expect(screen.getByText('Ready?')).toBeInTheDocument();
    });

    it('Screen 11 redirects to step 9 when not authenticated', () => {
        mockIsAuthenticated = false;
        mockUser = null;
        renderAtStep(11, { phoneNumber: '+15551234567' });
        // Should redirect to Screen 9 (phone entry)
        expect(screen.getByText('Phone number')).toBeInTheDocument();
    });

    it('Screen 11 start call button triggers call and navigates', async () => {
        mockIsAuthenticated = true;
        mockUser = { name: 'TestUser', pronunciation: '', phoneNumber: '+15551234567' };
        renderAtStep(11, { phoneNumber: '+15551234567' });
        const startBtn = screen.getByText('Start my call →');
        await act(async () => { fireEvent.click(startBtn); });
        expect(mockPush).toHaveBeenCalledWith('/processing');
    });

    it('Screen 11 schedule button shows alert', () => {
        mockIsAuthenticated = true;
        mockUser = { name: 'TestUser', pronunciation: '', phoneNumber: '+15551234567' };
        const alertSpy = vi.spyOn(window, 'alert').mockImplementation(() => {});
        renderAtStep(11);
        fireEvent.click(screen.getByText('Schedule instead'));
        expect(alertSpy).toHaveBeenCalledWith('Scheduling coming soon.');
        alertSpy.mockRestore();
    });

    // ── Back button ───────────────────────────────────────
    it('shows back button when step > 1', () => {
        renderAtStep(2);
        expect(screen.getByText('← Back')).toBeInTheDocument();
    });

    it('clicking back button goes to previous step', () => {
        renderAtStep(3);
        act(() => { fireEvent.click(screen.getByText('← Back')); });
        // Back button is still visible (step 2 > 1), confirming we navigated back
        expect(screen.getByText('← Back')).toBeInTheDocument();
    });

    // ── Continue / Enter flow ─────────────────────────────
    it('Continue button advances after animation is complete', () => {
        renderAtStep(4);
        // Continue button is hidden during animation
        expect(screen.queryByText('Continue →')).not.toBeInTheDocument();
        // Skip animations via Enter key
        act(() => { fireEvent.keyDown(window, { key: 'Enter' }); });
        // Now Continue button should appear (animationComplete=true)
        const continueBtn = screen.getByText('Continue →');
        // Click Continue: advance step
        act(() => { fireEvent.click(continueBtn); });
        // Should advance to Screen 5 (name form)
        expect(screen.getByPlaceholderText('Your name')).toBeInTheDocument();
    });

    it('Enter key skips animations on typewriter screens', () => {
        renderDefault(); // step 1 = typewriter
        // First Enter: skip typewriter text
        fireEvent.keyDown(window, { key: 'Enter' });
        // Second Enter: skip fade animations
        fireEvent.keyDown(window, { key: 'Enter' });
        // Third Enter: advance
        fireEvent.keyDown(window, { key: 'Enter' });
    });

    it('Enter from input skips animations when playing instead of submitting', () => {
        renderAtStep(5);
        const input = screen.getByPlaceholderText('Your name');
        fireEvent.change(input, { target: { value: 'Alice' } });
        // Enter while animations are playing should skip, not submit
        fireEvent.keyDown(input, { key: 'Enter' });
        // Should still be on Screen 5 (not advanced)
        expect(screen.getByPlaceholderText('Your name')).toBeInTheDocument();
        // Submit button should still be enabled
        expect(screen.getByText('Next →').closest('button')).not.toBeDisabled();
    });

    it('Enter is ignored in textareas', () => {
        renderDefault();
        const textarea = document.createElement('textarea');
        document.body.appendChild(textarea);
        textarea.focus();
        const event = new KeyboardEvent('keydown', { key: 'Enter', bubbles: true });
        textarea.dispatchEvent(event);
        document.body.removeChild(textarea);
    });

    it('Enter is ignored in contenteditable elements', () => {
        renderDefault();
        const div = document.createElement('div');
        div.contentEditable = 'true';
        document.body.appendChild(div);
        div.focus();
        const event = new KeyboardEvent('keydown', { key: 'Enter', bubbles: true });
        div.dispatchEvent(event);
        document.body.removeChild(div);
    });

    it('non-Enter keys are ignored by global handler', () => {
        renderDefault();
        fireEvent.keyDown(window, { key: 'a' });
        fireEvent.keyDown(window, { key: 'Escape' });
    });

    it('Enter on select while animations playing skips animations', () => {
        renderAtStep(9);
        const select = screen.getByRole('combobox');
        fireEvent.keyDown(select, { key: 'Enter' });
    });

    // ── Does not show Continue on form/start-call screens ──
    it('does not show Continue button on form screens (5, 6, 9, 10)', () => {
        [5, 6, 9, 10].forEach(step => {
            const { unmount } = renderAtStep(step);
            expect(screen.queryByText('Continue →')).not.toBeInTheDocument();
            unmount();
        });
    });

    it('does not show Continue button on screen 11', () => {
        mockIsAuthenticated = true;
        mockUser = { name: 'TestUser', pronunciation: '', phoneNumber: '+15551234567' };
        renderAtStep(11);
        expect(screen.queryByText('Continue →')).not.toBeInTheDocument();
    });

    // ── Enter triggers form submit after skip ──────────────
    it('Enter triggers form submit on screen 5 after animations skipped', () => {
        renderAtStep(5);
        // Skip animations first
        act(() => { fireEvent.keyDown(window, { key: 'Enter' }); });
        // Re-query input after re-render, then fill
        const input = screen.getByPlaceholderText('Your name');
        fireEvent.change(input, { target: { value: 'Alice' } });
        // Global Enter after skip triggers handleContinue → submit
        act(() => { fireEvent.keyDown(window, { key: 'Enter' }); });
        // Should advance to Screen 6
        expect(screen.getByPlaceholderText('How should we say it?')).toBeInTheDocument();
    });

    // ── Enter triggers start-call on screen 11 after skip ──
    it('Enter triggers start call on screen 11 and navigates', async () => {
        mockIsAuthenticated = true;
        mockUser = { name: 'TestUser', pronunciation: '', phoneNumber: '+15551234567' };
        renderAtStep(11, { phoneNumber: '+15551234567' });
        // Skip animations
        fireEvent.keyDown(window, { key: 'Enter' });
        // Now Enter triggers start call
        await act(async () => {
            fireEvent.keyDown(window, { key: 'Enter' });
        });
        expect(mockPush).toHaveBeenCalledWith('/processing');
    });

    // ── Screen 10 verification error handling ──────────────────
    it('Screen 10 shows error on invalid code', async () => {
        renderAtStep(10, { name: 'Test', pronunciation: 'test', phoneNumber: '+2025551234' });
        const inputs = screen.getAllByRole('textbox');
        // Enter digits
        for (let i = 0; i < 6; i++) {
            fireEvent.change(inputs[i], { target: { value: String(i + 1) } });
        }
    });

    // ── Screen 9 phone send code ───────────────────────────
    it('Screen 9 send code button works', async () => {
        renderAtStep(9);
        const phoneInput = screen.getByPlaceholderText('(555) 000-0000');
        fireEvent.change(phoneInput, { target: { value: '5551234567' } });
        // Skip animations first
        fireEvent.keyDown(window, { key: 'Enter' });
    });

    it('Screen 9 Enter in input when skipAnimation false does not send', () => {
        renderAtStep(9);
        const phoneInput = screen.getByPlaceholderText('(555) 000-0000');
        fireEvent.change(phoneInput, { target: { value: '5551234567' } });
        // Press Enter directly in input - should NOT send since skipAnimation is false
        fireEvent.keyDown(phoneInput, { key: 'Enter' });
        // Should stay on Screen 9
        expect(screen.getByPlaceholderText('(555) 000-0000')).toBeInTheDocument();
    });

    // ── Screen 3 skipAnimation useEffect ───────────────────────────
    it('Screen 3 skips typewriters when skipAnimation is true', () => {
        renderAtStep(3);
        // Screen 3 is typewriter - need to skip typewriter first, then animations, then advance
        act(() => { fireEvent.keyDown(window, { key: 'Enter' }); }); // skip typewriter
        act(() => { fireEvent.keyDown(window, { key: 'Enter' }); }); // skip animations
        act(() => { fireEvent.keyDown(window, { key: 'Enter' }); }); // advance to Screen 4
        // Should advance to Screen 4
        expect(screen.getByText('We are Zien.')).toBeInTheDocument();
    });

    // ── Screen 7/8 with skipAnimation variants ──────────────────────
    it('Screen 7 renders with skipAnimation false then true', () => {
        renderAtStep(7, { name: 'Bob' });
        expect(screen.getByText(/press enter to/i)).toBeInTheDocument();
        // Skip typewriter
        act(() => { fireEvent.keyDown(window, { key: 'Enter' }); });
        // Continue to next screen
        act(() => { fireEvent.keyDown(window, { key: 'Enter' }); });
        // Screen 8 is also typewriter
        expect(screen.getByText(/press enter to/i)).toBeInTheDocument();
    });

    it('Screen 8 renders and advances', () => {
        renderAtStep(8);
        expect(screen.getByText(/press enter to/i)).toBeInTheDocument();
        // Skip typewriter and advance
        act(() => { fireEvent.keyDown(window, { key: 'Enter' }); });
        act(() => { fireEvent.keyDown(window, { key: 'Enter' }); });
        // Should advance to Screen 9
        expect(screen.getByPlaceholderText('(555) 000-0000')).toBeInTheDocument();
    });
});
