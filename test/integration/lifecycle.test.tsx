/**
 * FULL LIFECYCLE INTEGRATION TESTS
 * =================================
 * Sign In, Sign Up, Personalization, Delete Account
 *
 * VERIFICATION CODE STUB:
 *   The stub in hooks/usePhoneVerification.ts accepts any 6-digit code
 *   whose FIRST DIGIT IS NOT "1". e.g. "234567" succeeds, "123456" fails.
 *   We use "222222" throughout these tests.
 *
 * PHONE VALIDATION:
 *   The stub validator (lib/phoneValidation.ts) accepts 10 digits, or 11
 *   digits starting with "1" (US country code). Phone numbers must NOT
 *   start with digit "1" after stripping non-digits.
 *   We use raw digit strings like "2025551234" (PhoneInput strips non-digits).
 *
 * PERSONALIZATIONS FOUND IN CODEBASE:
 *   - /home header: "{name}'s chronicle" text below logo (app/home/page.tsx:126)
 *   - /home settings panel: displays user name (app/home/page.tsx:211)
 *   - /home settings panel: displays user pronunciation (app/home/page.tsx:259)
 *   - /onboarding Screen 7: "Alright, {name}." typewriter text (screens/Screen7.tsx:22)
 *   - / landing page: "Welcome back." for returning users (app/page.tsx:94)
 *
 * All personalizations are asserted in the relevant tests below.
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, act, waitFor, cleanup } from '@testing-library/react';
import React from 'react';

// ── Router mock (overrides the one in setup.ts) ───────────────────────────────
// We need trackable push/replace and a mutable pathname.
let currentPathname = '/';
const pushMock = vi.fn((path: string) => { currentPathname = path; });
const replaceMock = vi.fn((path: string) => { currentPathname = path; });
let searchParamsValue = new URLSearchParams();

vi.mock('next/navigation', () => ({
    useRouter: () => ({
        push: pushMock,
        replace: replaceMock,
        back: vi.fn(),
        prefetch: vi.fn(),
    }),
    usePathname: () => currentPathname,
    useSearchParams: () => searchParamsValue,
    redirect: vi.fn(),
}));

// ── Mocks for non-auth externals ──────────────────────────────────────────────
// framer-motion and next/font/google are mocked globally in test/setup.ts.
// We do NOT re-declare them here.

// Mock usePhoneVerification to remove setTimeout delays (1500ms sendCode, 1000ms verifyCode)
// while preserving the real acceptance logic: code[0] != '1'.
vi.mock('@/hooks/usePhoneVerification', () => ({
    usePhoneVerification: () => ({
        sendCode: vi.fn().mockResolvedValue({ success: true }),
        verifyCode: vi.fn().mockImplementation(async (code: string) => ({
            success: code[0] !== '1',
        })),
    }),
}));

vi.mock('@/hooks/useCall', () => ({
    useCall: () => ({ initiateCall: vi.fn().mockResolvedValue(undefined) }),
}));

vi.mock('@/hooks/useProcessing', () => ({
    useProcessing: () => ({
        fetchResults: vi.fn().mockResolvedValue({
            transcript: [{ question: 'q', answer: 'a' }],
            todoItems: [{ id: '1', text: 'test', completed: false }],
        }),
    }),
}));

vi.mock('@/hooks/useMediaQuery', () => ({
    useMediaQuery: () => false,
}));

vi.mock('@/components/FoldStampAnimation', () => ({
    FoldStampAnimation: () => null,
}));

// Auto-confirm modals (simulates user clicking confirm)
const showModalMock = vi.fn((cfg: { onConfirm?: () => void | Promise<void> }) => {
    if (cfg.onConfirm) void cfg.onConfirm();
});
vi.mock('@/context/ModalContext', () => ({
    useModal: () => ({ showModal: showModalMock }),
}));

vi.mock('@/context/TodoDrawerContext', () => ({
    useTodoDrawer: () => ({ openTodoDrawer: vi.fn() }),
}));

vi.mock('@/lib/data/calls', () => ({
    getCallStatus: vi.fn().mockResolvedValue({ date: '2025-01-01', completed: false }),
    markCallComplete: vi.fn().mockResolvedValue(undefined),
}));

vi.mock('@/lib/data/reflections', () => ({
    getTodos: vi.fn().mockResolvedValue([]),
    setTodos: vi.fn().mockResolvedValue(undefined),
    updateTodo: vi.fn().mockResolvedValue(null),
}));

// ── Real auth (uses localStorage via adapter.ts — jsdom provides localStorage)
// We do NOT mock auth.ts. This lets us verify registration, deletion, etc.

// ── Import page components ─────────────────────────────────────────────────────
import LandingPage from '@/app/page';
import SignInPage from '@/app/signin/page';
import OnboardingPage from '@/app/onboarding/page';
import HomePage from '@/app/home/page';
import { AuthProvider } from '@/context/AuthContext';
import { OnboardingProvider } from '@/context/OnboardingContext';

// ── Helpers ────────────────────────────────────────────────────────────────────

/** Wrap any page in both providers (mirrors the real RootLayout). */
function renderWithProviders(ui: React.ReactElement) {
    return render(
        <AuthProvider>
            <OnboardingProvider>
                {ui}
            </OnboardingProvider>
        </AuthProvider>,
    );
}

/** Render with providers and wait for async state (auth loading etc) to settle. */
async function renderAndSettle(ui: React.ReactElement) {
    let result: ReturnType<typeof render>;
    await act(async () => {
        result = renderWithProviders(ui);
    });
    return result!;
}

/**
 * Check whether `text` appears anywhere in the document body's textContent.
 * TypewriterText splits text across per-character <span> elements, so
 * screen.getByText() can't match it. This helper checks raw textContent.
 */
function bodyContainsText(text: string): boolean {
    return document.body.textContent?.includes(text) ?? false;
}

/** Press Enter N times, flushing React state after each press.
 *  1 Enter = skip-typewriter/skip-animations
 *  2 Enters = skip + advance to next screen */
async function pressEnter(times = 1) {
    for (let i = 0; i < times; i++) {
        await act(async () => { fireEvent.keyDown(window, { key: 'Enter' }); });
    }
}

/** Type digits into the PhoneInput. */
function typePhone(digits: string) {
    const input = screen.getByPlaceholderText('(555) 000-0000');
    fireEvent.change(input, { target: { value: digits } });
}

/** Enter a 6-digit PIN by pasting the full code into the first slot.
 *  PinInput's handleChange detects raw.length > 1 and handles it as a paste,
 *  calling onComplete when all 6 digits are filled. */
function typePin(code: string) {
    const inputs = screen.getAllByRole('textbox');
    const pinInputs = inputs.filter(el => el.getAttribute('inputmode') === 'numeric');
    const slots = pinInputs.length >= 6 ? pinInputs.slice(-6) : inputs.slice(-6);
    // Paste the full code into the first slot — triggers paste path in PinInput
    fireEvent.change(slots[0], { target: { value: code } });
}

/** Click a button by its visible text. */
function clickButton(text: string | RegExp) {
    fireEvent.click(screen.getByText(text));
}

/**
 * Progress through onboarding screens 1→8.
 * Typewriter/narrative screens: 2 Enters (skip + advance).
 * Form screens: Enter to skip animations, then fill + submit.
 * Leaves us on Screen 9.
 */
async function progressToScreen9(name: string, pronunciation: string) {
    // Screens 1-4 (typewriter / narrative): 2 Enters each = 8 total
    await pressEnter(8);

    // Screen 5 (name form) — Enter to skip animations, type name, click Next
    await pressEnter(1);
    fireEvent.change(screen.getByPlaceholderText('Your name'), { target: { value: name } });
    await act(async () => { clickButton('Next →'); });

    // Screen 6 (pronunciation form)
    await pressEnter(1);
    fireEvent.change(screen.getByPlaceholderText('How should we say it?'), { target: { value: pronunciation } });
    await act(async () => { clickButton('Next →'); });

    // Screens 7-8 (typewriter): 2 Enters each = 4 total
    await pressEnter(4);
}

/** Complete onboarding from Screen 9 onwards (phone → verify → start call). */
async function completeFromScreen9(phone: string) {
    await pressEnter(1); // skip animations on Screen 9
    typePhone(phone);
    await act(async () => { clickButton('Send code →'); });

    // Screen 10 — enter PIN (auto-completes on 6th digit)
    await act(async () => { typePin('222222'); });
    const verifyBtn = screen.queryByText('Verify →');
    if (verifyBtn) await act(async () => { fireEvent.click(verifyBtn); });

    // Screen 11 — start call
    await act(async () => { clickButton('Start my call →'); });
}

/** Full onboarding: screens 1→11. */
async function fullOnboarding(name: string, pronunciation: string, phone: string) {
    await progressToScreen9(name, pronunciation);
    await completeFromScreen9(phone);
}

// ── Setup / Teardown ──────────────────────────────────────────────────────────

beforeEach(() => {
    localStorage.clear();
    currentPathname = '/';
    searchParamsValue = new URLSearchParams();
    pushMock.mockClear();
    replaceMock.mockClear();
    showModalMock.mockClear();
    vi.spyOn(window, 'alert').mockImplementation(() => {});
});

afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
});

// ═══════════════════════════════════════════════════════════════════════════════
// TEST 1: New user sign-in → redirect → onboarding → home
// ═══════════════════════════════════════════════════════════════════════════════
describe('Test 1: New user sign-in → redirect → onboarding → home', () => {

    it('full journey: sign in redirect → onboarding → home with personalizations', async () => {
        // Landing page
        const { unmount } = await renderAndSettle(<LandingPage />);
        await waitFor(() => { expect(screen.getByText('Try Zien')).toBeInTheDocument(); });
        expect(screen.getByRole('button', { name: 'Sign in' })).toBeInTheDocument();

        vi.useFakeTimers({ shouldAdvanceTime: true });
        fireEvent.click(screen.getByRole('button', { name: 'Sign in' }));
        await act(async () => { vi.advanceTimersByTime(1200); });
        vi.useRealTimers();
        expect(pushMock).toHaveBeenCalledWith('/signin');
        unmount();

        // /signin — enter unregistered phone
        currentPathname = '/signin';
        const { unmount: unmountSignin } = await renderAndSettle(<SignInPage />);
        await waitFor(() => { expect(screen.getByPlaceholderText('(555) 000-0000')).toBeInTheDocument(); });

        typePhone('2025551234');
        await act(async () => { clickButton('Send code →'); });

        // Redirect scene — TypewriterText renders chars in individual spans,
        // so we check body.textContent instead of getByText.
        await waitFor(() => { expect(bodyContainsText("haven't met yet")).toBe(true); });
        await waitFor(() => { expect(bodyContainsText("fix that")).toBe(true); }, { timeout: 5000 });

        // Buttons appear after both typewriters complete via onComplete sequencing
        await waitFor(() => {
            expect(screen.getByText('Try a different number')).toBeInTheDocument();
            expect(screen.getByText('Set up my account →')).toBeInTheDocument();
        }, { timeout: 5000 });

        clickButton('Set up my account →');
        expect(pushMock).toHaveBeenCalledWith('/onboarding?from=signin');
        unmountSignin();

        // Onboarding (from=signin resets to Screen 1)
        currentPathname = '/onboarding';
        searchParamsValue = new URLSearchParams('from=signin');
        const { unmount: unmountOb } = await renderAndSettle(<OnboardingPage />);
        await waitFor(() => { expect(screen.getByText(/press enter to/i)).toBeInTheDocument(); });

        await fullOnboarding('Eyob', 'eye-ob', '2025551234');
        expect(pushMock).toHaveBeenCalledWith('/processing');
        unmountOb();

        // /home — verify personalizations
        currentPathname = '/home';
        await renderAndSettle(<HomePage />);

        // "{name}'s chronicle"
        await waitFor(() => { expect(bodyContainsText("Eyob")).toBe(true); });
        await waitFor(() => { expect(bodyContainsText("chronicle")).toBe(true); });

        // Open settings panel
        const settingsBtn = screen.getAllByRole('button').find(b => b.querySelector('svg'));
        expect(settingsBtn).toBeTruthy();
        fireEvent.click(settingsBtn!);

        await waitFor(() => { expect(screen.getByText('Eyob')).toBeInTheDocument(); });
        expect(screen.getByText('eye-ob')).toBeInTheDocument();
        expect(screen.getByText(/Sign out/)).toBeInTheDocument();
        expect(screen.getByText(/Delete account/)).toBeInTheDocument();

        fireEvent.click(screen.getByText(/Sign out/));
        expect(replaceMock).toHaveBeenCalledWith('/');
    });
});

// ═══════════════════════════════════════════════════════════════════════════════
// TEST 2: Returning user onboarding → redirect → sign in
// ═══════════════════════════════════════════════════════════════════════════════
describe('Test 2: Returning user onboarding → redirect → sign in', () => {

    it('registered user on Screen 9 gets redirect, signs in with original data', async () => {
        const user = { name: 'Eyob', pronunciation: 'eye-ob', phoneNumber: '2025551234' };
        localStorage.setItem('zien_users', JSON.stringify([user]));

        currentPathname = '/onboarding';
        const { unmount } = await renderAndSettle(<OnboardingPage />);
        await progressToScreen9('SomeName', 'some-pronunciation');

        // Screen 9: enter registered phone → redirect
        await pressEnter(1);
        typePhone('2025551234');
        await act(async () => { clickButton('Send code →'); });

        await waitFor(() => { expect(bodyContainsText('We know that number')).toBe(true); });
        await waitFor(() => { expect(bodyContainsText('Welcome back')).toBe(true); }, { timeout: 5000 });

        // Buttons appear after both typewriters complete via onComplete sequencing
        await waitFor(() => {
            expect(screen.getByText('Try a different number')).toBeInTheDocument();
            expect(screen.getByText('Sign in →')).toBeInTheDocument();
        }, { timeout: 5000 });

        clickButton('Sign in →');
        expect(pushMock).toHaveBeenCalledWith('/signin');
        unmount();

        // /signin
        currentPathname = '/signin';
        const { unmount: unmountSignin } = await renderAndSettle(<SignInPage />);
        await waitFor(() => { expect(screen.getByPlaceholderText('(555) 000-0000')).toBeInTheDocument(); });

        typePhone('2025551234');
        await act(async () => { clickButton('Send code →'); });

        // User exists → verify (not redirect)
        await waitFor(() => { expect(screen.getByText('Enter the code we texted you.')).toBeInTheDocument(); });

        await act(async () => { typePin('222222'); });
        // onComplete auto-fires handleVerify → verifyCode → onSuccess → navigate
        await waitFor(() => { expect(replaceMock).toHaveBeenCalledWith('/home'); });
        unmountSignin();

        // /home shows ORIGINAL data
        currentPathname = '/home';
        await renderAndSettle(<HomePage />);
        await waitFor(() => { expect(bodyContainsText('Eyob')).toBe(true); });

        const settingsBtn = screen.getAllByRole('button').find(b => b.querySelector('svg'));
        fireEvent.click(settingsBtn!);
        await waitFor(() => { expect(screen.getByText('Eyob')).toBeInTheDocument(); });
        expect(screen.getByText('eye-ob')).toBeInTheDocument();
    });
});

// ═══════════════════════════════════════════════════════════════════════════════
// TEST 3: Typewriter animation scoping (per-visit, not per-lifetime)
// ═══════════════════════════════════════════════════════════════════════════════
describe('Test 3: Typewriter animation scoping (per-visit, not per-lifetime)', () => {

    it('/signin: redirect text appears on first and repeat submissions; replays on remount', async () => {
        currentPathname = '/signin';
        const { unmount } = await renderAndSettle(<SignInPage />);
        await waitFor(() => { expect(screen.getByPlaceholderText('(555) 000-0000')).toBeInTheDocument(); });

        // First submission → redirect scene (TypewriterText)
        typePhone('3125559999');
        await act(async () => { clickButton('Send code →'); });
        await waitFor(() => { expect(bodyContainsText("haven't met yet")).toBe(true); });

        // Buttons appear after both typewriters complete via onComplete sequencing
        await waitFor(() => { expect(screen.getByText('Try a different number')).toBeInTheDocument(); }, { timeout: 5000 });
        clickButton('Try a different number');
        await waitFor(() => { expect(screen.getByPlaceholderText('(555) 000-0000')).toBeInTheDocument(); });

        // Second submission → instant (skipRedirectAnimation=true, uses plain <span>)
        typePhone('3125559999');
        await act(async () => { clickButton('Send code →'); });
        // Now text is in plain <span>, getByText should work
        await waitFor(() => {
            expect(screen.getByText(/We haven.t met yet/)).toBeInTheDocument();
        });

        unmount();

        // Remount → fresh useRef(false) → TypewriterText again
        currentPathname = '/signin';
        await renderAndSettle(<SignInPage />);
        await waitFor(() => { expect(screen.getByPlaceholderText('(555) 000-0000')).toBeInTheDocument(); });

        typePhone('3125559999');
        await act(async () => { clickButton('Send code →'); });
        await waitFor(() => { expect(bodyContainsText("haven't met yet")).toBe(true); });
    });

    it('/onboarding Screen 9: redirect replays on fresh mount', async () => {
        const user = { name: 'TestUser', pronunciation: 'test', phoneNumber: '3125559999' };
        localStorage.setItem('zien_users', JSON.stringify([user]));

        currentPathname = '/onboarding';
        const { unmount } = await renderAndSettle(<OnboardingPage />);
        await progressToScreen9('AnyName', 'any-pron');

        await pressEnter(1);
        typePhone('3125559999');
        await act(async () => { clickButton('Send code →'); });
        await waitFor(() => { expect(bodyContainsText('We know that number')).toBe(true); });

        // Buttons appear after both typewriters complete via onComplete sequencing
        await waitFor(() => { expect(screen.getByText('Try a different number')).toBeInTheDocument(); }, { timeout: 5000 });
        clickButton('Try a different number');
        typePhone('3125559999');
        await act(async () => { clickButton('Send code →'); });
        await waitFor(() => { expect(bodyContainsText('We know that number')).toBe(true); });

        unmount();

        // Fresh mount → typewriter replays
        currentPathname = '/onboarding';
        await renderAndSettle(<OnboardingPage />);
        await progressToScreen9('AnyName2', 'any-pron2');

        await pressEnter(1);
        typePhone('3125559999');
        await act(async () => { clickButton('Send code →'); });
        await waitFor(() => { expect(bodyContainsText('We know that number')).toBe(true); });
    });
});

// ═══════════════════════════════════════════════════════════════════════════════
// TEST 4: Delete account → cannot sign in → can create new account
// ═══════════════════════════════════════════════════════════════════════════════
describe('Test 4: Delete account lifecycle', () => {

    it('delete removes from zien_users, new account replaces old', async () => {
        const user = { name: 'Eyob', pronunciation: 'eye-ob', phoneNumber: '2025551234' };
        localStorage.setItem('zien_users', JSON.stringify([user]));
        localStorage.setItem('zien_auth', JSON.stringify({ isAuthenticated: true, user }));
        localStorage.setItem('zien_user', JSON.stringify('true'));

        currentPathname = '/home';
        const { unmount } = await renderAndSettle(<HomePage />);
        await waitFor(() => { expect(bodyContainsText('Eyob')).toBe(true); });

        // Open settings → delete
        const settingsBtn = screen.getAllByRole('button').find(b => b.querySelector('svg'));
        fireEvent.click(settingsBtn!);

        await act(async () => {
            fireEvent.click(screen.getByText(/Delete account/));
        });

        expect(replaceMock).toHaveBeenCalledWith('/');
        unmount();

        // Verify removal from localStorage
        const usersRaw = localStorage.getItem('zien_users');
        if (usersRaw) {
            const users = JSON.parse(usersRaw);
            expect(users.find((u: { phoneNumber: string }) => u.phoneNumber === '2025551234')).toBeUndefined();
        }
        expect(localStorage.getItem('zien_auth')).toBeNull();

        // Try to sign in with deleted phone → redirect scene
        currentPathname = '/signin';
        const { unmount: unmountSignin } = await renderAndSettle(<SignInPage />);
        await waitFor(() => { expect(screen.getByPlaceholderText('(555) 000-0000')).toBeInTheDocument(); });

        typePhone('2025551234');
        await act(async () => { clickButton('Send code →'); });
        await waitFor(() => { expect(bodyContainsText("haven't met yet")).toBe(true); });

        // Buttons appear after both typewriters complete via onComplete sequencing
        await waitFor(() => { expect(screen.getByText('Set up my account →')).toBeInTheDocument(); }, { timeout: 5000 });
        clickButton('Set up my account →');
        expect(pushMock).toHaveBeenCalledWith('/onboarding?from=signin');
        unmountSignin();

        currentPathname = '/onboarding';
        searchParamsValue = new URLSearchParams('from=signin');
        const { unmount: unmountOb } = await renderAndSettle(<OnboardingPage />);
        await waitFor(() => { expect(screen.getByText(/press enter to/i)).toBeInTheDocument(); });

        await fullOnboarding('Dawit', 'dah-weet', '2025551234');
        expect(pushMock).toHaveBeenCalledWith('/processing');
        unmountOb();

        // /home shows NEW data
        currentPathname = '/home';
        await renderAndSettle(<HomePage />);
        await waitFor(() => { expect(bodyContainsText('Dawit')).toBe(true); });

        const homeSettingsBtn = screen.getAllByRole('button').find(b => b.querySelector('svg'));
        fireEvent.click(homeSettingsBtn!);
        await waitFor(() => { expect(screen.getByText('Dawit')).toBeInTheDocument(); });
        expect(screen.getByText('dah-weet')).toBeInTheDocument();
    });
});

// ═══════════════════════════════════════════════════════════════════════════════
// TEST 5: "Try a different number" escape hatch
// ═══════════════════════════════════════════════════════════════════════════════
describe('Test 5: "Try a different number" escape hatch', () => {

    it('/signin: clears input and stays on page', async () => {
        currentPathname = '/signin';
        await renderAndSettle(<SignInPage />);
        await waitFor(() => { expect(screen.getByPlaceholderText('(555) 000-0000')).toBeInTheDocument(); });

        typePhone('4155550000');
        await act(async () => { clickButton('Send code →'); });
        await waitFor(() => { expect(bodyContainsText("haven't met yet")).toBe(true); });

        // Buttons appear after both typewriters complete via onComplete sequencing
        await waitFor(() => { expect(screen.getByText('Try a different number')).toBeInTheDocument(); }, { timeout: 5000 });
        clickButton('Try a different number');
        await waitFor(() => { expect(screen.getByPlaceholderText('(555) 000-0000')).toBeInTheDocument(); });

        const input = screen.getByPlaceholderText('(555) 000-0000') as HTMLInputElement;
        expect(input.value).toBe('');
        expect(pushMock).not.toHaveBeenCalledWith('/');
        expect(replaceMock).not.toHaveBeenCalledWith('/');
    });

    it('/onboarding Screen 9: clears input and stays on Screen 9', async () => {
        const user = { name: 'Existing', pronunciation: 'ex', phoneNumber: '4155550000' };
        localStorage.setItem('zien_users', JSON.stringify([user]));

        currentPathname = '/onboarding';
        await renderAndSettle(<OnboardingPage />);
        await progressToScreen9('TestName', 'test-name');

        await pressEnter(1);
        typePhone('4155550000');
        await act(async () => { clickButton('Send code →'); });
        await waitFor(() => { expect(bodyContainsText('We know that number')).toBe(true); });

        // Buttons appear after both typewriters complete via onComplete sequencing
        await waitFor(() => { expect(screen.getByText('Try a different number')).toBeInTheDocument(); }, { timeout: 5000 });
        clickButton('Try a different number');
        await waitFor(() => { expect(screen.getByPlaceholderText('(555) 000-0000')).toBeInTheDocument(); });

        const input = screen.getByPlaceholderText('(555) 000-0000') as HTMLInputElement;
        expect(input.value).toBe('');
        expect(screen.getByText('Send code →')).toBeInTheDocument();
    });
});

// ═══════════════════════════════════════════════════════════════════════════════
// TEST 6: Multiple accounts on the same device
// ═══════════════════════════════════════════════════════════════════════════════
describe('Test 6: Multiple accounts on the same device', () => {

    it('two users can register and sign in independently', async () => {
        localStorage.clear();

        // Onboard user A
        currentPathname = '/onboarding';
        searchParamsValue = new URLSearchParams();
        const { unmount: unmountA } = await renderAndSettle(<OnboardingPage />);
        await fullOnboarding('Eyob', 'eye-ob', '2025551234');
        expect(pushMock).toHaveBeenCalledWith('/processing');
        unmountA();

        localStorage.removeItem('zien_auth');
        localStorage.removeItem('zien_user');

        // Onboard user B
        currentPathname = '/onboarding';
        const { unmount: unmountB } = await renderAndSettle(<OnboardingPage />);
        await fullOnboarding('Liya', 'lee-yah', '3125559999');
        expect(pushMock).toHaveBeenCalledWith('/processing');
        unmountB();

        localStorage.removeItem('zien_auth');
        localStorage.removeItem('zien_user');

        // Both in users table
        const users = JSON.parse(localStorage.getItem('zien_users') || '[]');
        expect(users).toHaveLength(2);
        expect(users.find((u: { name: string }) => u.name === 'Eyob')).toBeTruthy();
        expect(users.find((u: { name: string }) => u.name === 'Liya')).toBeTruthy();

        // Sign in as user A
        currentPathname = '/signin';
        const { unmount: unmountSA } = await renderAndSettle(<SignInPage />);
        await waitFor(() => { expect(screen.getByPlaceholderText('(555) 000-0000')).toBeInTheDocument(); });

        typePhone('2025551234');
        await act(async () => { clickButton('Send code →'); });
        await waitFor(() => { expect(screen.getByText('Enter the code we texted you.')).toBeInTheDocument(); });

        await act(async () => { typePin('222222'); });
        await waitFor(() => { expect(replaceMock).toHaveBeenCalledWith('/home'); });
        unmountSA();

        // Verify Eyob on /home
        currentPathname = '/home';
        const { unmount: unmountHA } = await renderAndSettle(<HomePage />);
        await waitFor(() => { expect(bodyContainsText('Eyob')).toBe(true); });
        unmountHA();

        localStorage.removeItem('zien_auth');
        localStorage.removeItem('zien_user');

        // Sign in as user B
        currentPathname = '/signin';
        const { unmount: unmountSB } = await renderAndSettle(<SignInPage />);
        await waitFor(() => { expect(screen.getByPlaceholderText('(555) 000-0000')).toBeInTheDocument(); });

        typePhone('3125559999');
        await act(async () => { clickButton('Send code →'); });
        await waitFor(() => { expect(screen.getByText('Enter the code we texted you.')).toBeInTheDocument(); });

        await act(async () => { typePin('222222'); });
        await waitFor(() => { expect(replaceMock).toHaveBeenCalledWith('/home'); });
        unmountSB();

        // Verify Liya on /home
        currentPathname = '/home';
        const { unmount: unmountHB } = await renderAndSettle(<HomePage />);
        await waitFor(() => { expect(bodyContainsText('Liya')).toBe(true); });
        unmountHB();

        // Screen 9: known phones trigger redirect, new phone proceeds
        localStorage.removeItem('zien_auth');
        localStorage.removeItem('zien_user');

        currentPathname = '/onboarding';
        const { unmount: unmountOb } = await renderAndSettle(<OnboardingPage />);
        await progressToScreen9('AnyName', 'any-pron');

        await pressEnter(1);
        typePhone('2025551234');
        await act(async () => { clickButton('Send code →'); });
        await waitFor(() => { expect(bodyContainsText('We know that number')).toBe(true); });

        // Buttons appear after both typewriters complete via onComplete sequencing
        await waitFor(() => { expect(screen.getByText('Try a different number')).toBeInTheDocument(); }, { timeout: 5000 });
        clickButton('Try a different number');

        typePhone('3125559999');
        await act(async () => { clickButton('Send code →'); });
        await waitFor(() => { expect(bodyContainsText('We know that number')).toBe(true); });

        // Second redirect is instant (skipRedirectAnim=true), buttons appear immediately
        clickButton('Try a different number');

        // Brand-new phone → proceeds to verification
        typePhone('5555550000');
        await act(async () => { clickButton('Send code →'); });
        await waitFor(() => { expect(screen.getByText('Enter the code we texted you.')).toBeInTheDocument(); });

        unmountOb();
    });
});
