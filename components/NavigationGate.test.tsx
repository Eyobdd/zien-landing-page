import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import React from 'react';

// Must mock usePathname before importing component
const mockPathname = vi.fn(() => '/');
vi.mock('next/navigation', async () => {
    const actual = await vi.importActual('next/navigation');
    return {
        ...actual as object,
        usePathname: () => mockPathname(),
        useRouter: () => ({
            push: vi.fn(),
            replace: vi.fn(),
            back: vi.fn(),
            prefetch: vi.fn(),
        }),
    };
});

// Mock the NavigationBar so we can detect if it renders
vi.mock('@/components/NavigationBar', () => ({
    NavigationBar: () => <div data-testid="nav-bar">NavigationBar</div>,
}));

import { NavigationGate } from '@/components/NavigationGate';

describe('NavigationGate', () => {
    it('renders NavigationBar on /zien routes', () => {
        mockPathname.mockReturnValue('/zien');
        render(<NavigationGate />);
        expect(screen.getByTestId('nav-bar')).toBeInTheDocument();
    });

    it('renders NavigationBar on /zien/transcript', () => {
        mockPathname.mockReturnValue('/zien/transcript');
        render(<NavigationGate />);
        expect(screen.getByTestId('nav-bar')).toBeInTheDocument();
    });

    it('does not render NavigationBar on /onboarding', () => {
        mockPathname.mockReturnValue('/onboarding');
        render(<NavigationGate />);
        expect(screen.queryByTestId('nav-bar')).not.toBeInTheDocument();
    });

    it('does not render NavigationBar on /processing', () => {
        mockPathname.mockReturnValue('/processing');
        render(<NavigationGate />);
        expect(screen.queryByTestId('nav-bar')).not.toBeInTheDocument();
    });

    it('does not render NavigationBar on /', () => {
        mockPathname.mockReturnValue('/');
        render(<NavigationGate />);
        expect(screen.queryByTestId('nav-bar')).not.toBeInTheDocument();
    });
});
