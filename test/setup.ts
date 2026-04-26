import '@testing-library/jest-dom/vitest';

// Mock framer-motion to avoid animation complexity in tests
vi.mock('framer-motion', () => {
    const React = require('react');

    const motion = new Proxy(
        {},
        {
            get: (_target, prop: string) => {
                return React.forwardRef((props: Record<string, unknown>, ref: React.Ref<unknown>) => {
                    const {
                        initial: _initial,
                        animate: _animate,
                        exit: _exit,
                        transition: _transition,
                        whileHover: _whileHover,
                        whileTap: _whileTap,
                        whileFocus: _whileFocus,
                        whileDrag: _whileDrag,
                        whileInView: _whileInView,
                        variants: _variants,
                        layout: _layout,
                        layoutId: _layoutId,
                        onAnimationStart: _onAnimationStart,
                        onAnimationComplete: _onAnimationComplete,
                        ...rest
                    } = props;
                    return React.createElement(prop, { ...rest, ref });
                });
            },
        }
    );

    return {
        motion,
        AnimatePresence: ({ children }: { children: React.ReactNode }) => children,
        useAnimation: () => ({ start: vi.fn(), stop: vi.fn(), set: vi.fn() }),
        useMotionValue: (initial: number) => ({ get: () => initial, set: vi.fn() }),
        useTransform: () => ({ get: () => 0, set: vi.fn() }),
        useSpring: () => ({ get: () => 0, set: vi.fn() }),
    };
});

// Mock next/navigation
vi.mock('next/navigation', () => ({
    useRouter: () => ({
        push: vi.fn(),
        replace: vi.fn(),
        back: vi.fn(),
        prefetch: vi.fn(),
    }),
    usePathname: () => '/',
    useSearchParams: () => new URLSearchParams(),
    redirect: vi.fn(),
}));

// Mock next/font/google
vi.mock('next/font/google', () => ({
    Inter: () => ({ variable: '--font-inter' }),
    Playfair_Display: () => ({ variable: '--font-playfair' }),
    JetBrains_Mono: () => ({ variable: '--font-jetbrains' }),
}));

// Mock matchMedia
Object.defineProperty(window, 'matchMedia', {
    writable: true,
    value: vi.fn().mockImplementation((query: string) => ({
        matches: false,
        media: query,
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn(),
    })),
});

// Mock sessionStorage
const sessionStore: Record<string, string> = {};
Object.defineProperty(window, 'sessionStorage', {
    value: {
        getItem: vi.fn((key: string) => sessionStore[key] ?? null),
        setItem: vi.fn((key: string, value: string) => { sessionStore[key] = value; }),
        removeItem: vi.fn((key: string) => { delete sessionStore[key]; }),
        clear: vi.fn(() => { Object.keys(sessionStore).forEach(k => delete sessionStore[k]); }),
        get length() { return Object.keys(sessionStore).length; },
        key: vi.fn((i: number) => Object.keys(sessionStore)[i] ?? null),
    },
});
