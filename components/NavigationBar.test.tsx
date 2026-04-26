import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
import React from 'react';

const mockPush = vi.fn();
const mockPathname = vi.fn(() => '/zien');

vi.mock('next/navigation', () => ({
    usePathname: () => mockPathname(),
    useRouter: () => ({
        push: mockPush,
        replace: vi.fn(),
        back: vi.fn(),
        prefetch: vi.fn(),
    }),
}));

import { NavigationBar, FloatingAction } from '@/components/NavigationBar';

describe('NavigationBar', () => {
    beforeEach(() => {
        mockPush.mockClear();
        mockPathname.mockReturnValue('/zien');
    });

    it('renders after mounting', () => {
        render(<NavigationBar />);
        // Brand should show on /zien
        expect(screen.getByText('Zien')).toBeInTheDocument();
    });

    it('shows brand on /zien route', () => {
        mockPathname.mockReturnValue('/zien');
        render(<NavigationBar />);
        expect(screen.getByText('Zien')).toBeInTheDocument();
    });

    it('shows brand on /zien/transcript route', () => {
        mockPathname.mockReturnValue('/zien/transcript');
        render(<NavigationBar />);
        expect(screen.getByText('Zien')).toBeInTheDocument();
    });

    it('shows brand on /processing route', () => {
        mockPathname.mockReturnValue('/processing');
        render(<NavigationBar />);
        expect(screen.getByText('Zien')).toBeInTheDocument();
    });

    it('shows back button on /zien/transcript', () => {
        mockPathname.mockReturnValue('/zien/transcript');
        render(<NavigationBar />);
        expect(screen.getByText('Back')).toBeInTheDocument();
    });

    it('navigates to /zien when back is clicked on transcript', () => {
        mockPathname.mockReturnValue('/zien/transcript');
        render(<NavigationBar />);
        fireEvent.click(screen.getByText('Back'));
        expect(mockPush).toHaveBeenCalledWith('/zien');
    });

    // NavigationGate only mounts NavigationBar on /zien* routes,
    // so /onboarding back button tests are no longer applicable.
    it('does not show back button on /zien (non-transcript)', () => {
        mockPathname.mockReturnValue('/zien');
        render(<NavigationBar />);
        expect(screen.queryByText('Back')).not.toBeInTheDocument();
    });
});

describe('FloatingAction', () => {
    it('renders children into action-slot portal', () => {
        // Create the portal target
        const slot = document.createElement('div');
        slot.id = 'action-slot';
        document.body.appendChild(slot);

        render(<FloatingAction><span>Action</span></FloatingAction>);
        expect(screen.getByText('Action')).toBeInTheDocument();

        document.body.removeChild(slot);
    });

    it('renders nothing when action-slot does not exist', () => {
        // Ensure no action-slot exists
        const existing = document.getElementById('action-slot');
        if (existing) existing.remove();

        const { container } = render(<FloatingAction><span>Orphan</span></FloatingAction>);
        expect(screen.queryByText('Orphan')).not.toBeInTheDocument();
    });
});
