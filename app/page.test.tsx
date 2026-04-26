import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
import React from 'react';

const pushMock = vi.fn();
const replaceMock = vi.fn();
let mockIsCompactLayout = false;

vi.mock('next/navigation', async () => {
    return {
        redirect: vi.fn(),
        useRouter: () => ({ push: pushMock, replace: replaceMock, back: vi.fn(), prefetch: vi.fn() }),
        usePathname: () => '/',
    };
});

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

vi.mock('@/lib/data/auth', () => ({
    getSession: vi.fn().mockResolvedValue({ isAuthenticated: false, user: null }),
    hasEverUsedApp: vi.fn().mockReturnValue(false),
    signIn: vi.fn().mockResolvedValue(undefined),
    signOut: vi.fn().mockResolvedValue(undefined),
}));

vi.mock('@/hooks/useMediaQuery', () => ({
    useMediaQuery: () => mockIsCompactLayout,
}));

import { AuthProvider } from '@/context/AuthContext';

async function renderLandingPage() {
    const { default: LandingPage } = await import('@/app/page');
    let result: ReturnType<typeof render>;

    await act(async () => {
        result = render(<AuthProvider><LandingPage /></AuthProvider>);
    });

    return result!;
}

describe('LandingPage', () => {
    beforeEach(() => {
        pushMock.mockClear();
        replaceMock.mockClear();
        vi.clearAllMocks();
        mockIsCompactLayout = false;
    });

    it('renders the artifact-era landing content', async () => {
        await renderLandingPage();

        expect(screen.getByText('Issue No. 001')).toBeDefined();
        expect(screen.getByRole('button', { name: 'Try Zien' })).toBeDefined();
        expect(screen.getByRole('button', { name: 'Sign in' })).toBeDefined();
        expect(screen.getByRole('heading', { name: /You know what you\s*want out of life\./ })).toBeDefined();
        expect(screen.getByText(/Your life is a collection of narratives\./)).toBeDefined();
    });

    it('navigates to /onboarding when Try Zien is clicked after the transition delay', async () => {
        vi.useFakeTimers({ shouldAdvanceTime: true });

        try {
            await renderLandingPage();

            fireEvent.click(screen.getByRole('button', { name: 'Try Zien' }));

            await act(async () => {
                vi.advanceTimersByTime(1200);
            });

            expect(pushMock).toHaveBeenCalledWith('/onboarding');
        } finally {
            vi.useRealTimers();
        }
    });

    it('navigates to /signin when Sign in is clicked', async () => {
        vi.useFakeTimers({ shouldAdvanceTime: true });

        try {
            await renderLandingPage();

            fireEvent.click(screen.getByRole('button', { name: 'Sign in' }));

            await act(async () => {
                vi.advanceTimersByTime(1200);
            });

            expect(pushMock).toHaveBeenCalledWith('/signin');
        } finally {
            vi.useRealTimers();
        }
    });

    it('keeps spacing intact when mobile line breaks are omitted', async () => {
        mockIsCompactLayout = true;

        await renderLandingPage();

        expect(screen.getByRole('heading', { name: /You know what you want out of life\./ })).toBeDefined();
        expect(screen.getByText(/The hard part is prioritizing it day after day\./)).toBeDefined();
    });
});
