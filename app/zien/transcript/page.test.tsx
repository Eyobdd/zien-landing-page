import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import React from 'react';

const mockPush = vi.fn();
const mockReplace = vi.fn();
vi.mock('next/navigation', () => ({
    useRouter: () => ({ push: mockPush, replace: mockReplace, back: vi.fn(), prefetch: vi.fn() }),
    usePathname: () => '/zien/transcript',
}));

const mockTranscript = [
    { question: 'What are you grateful for?', answer: 'Morning coffee.' },
    { question: 'What did you do today?', answer: 'Worked on pitch deck.' },
];

vi.mock('@/context/OnboardingContext', () => ({
    useOnboarding: () => ({
        transcript: mockTranscript,
    }),
}));

vi.mock('@/context/AuthContext', () => ({
    useAuth: () => ({
        isAuthenticated: true,
        loading: false,
        user: { name: 'Test', pronunciation: '', phoneNumber: '+11234567890' },
        signIn: vi.fn(),
        signOut: vi.fn(),
    }),
}));

import TranscriptPage from '@/app/zien/transcript/page';

describe('TranscriptPage', () => {
    beforeEach(() => {
        mockPush.mockClear();
        sessionStorage.clear();
    });

    it('renders the page title', () => {
        render(<TranscriptPage />);
        expect(screen.getByText('Your Transcript')).toBeInTheDocument();
    });

    it('renders all transcript entries', () => {
        render(<TranscriptPage />);
        expect(screen.getByText('What are you grateful for?')).toBeInTheDocument();
        expect(screen.getByText('Morning coffee.')).toBeInTheDocument();
        expect(screen.getByText('What did you do today?')).toBeInTheDocument();
        expect(screen.getByText('Worked on pitch deck.')).toBeInTheDocument();
    });

    it('navigates back to /home by default when no referrer is set', () => {
        render(<TranscriptPage />);
        const backButtons = screen.getAllByText(/Back/);
        fireEvent.click(backButtons[0]);
        expect(mockPush).toHaveBeenCalledWith('/home');
    });

    it('navigates back to referrer when set', () => {
        sessionStorage.setItem('zien_transcript_referrer', '/zien');
        render(<TranscriptPage />);
        const backButtons = screen.getAllByText(/Back/);
        fireEvent.click(backButtons[0]);
        expect(mockPush).toHaveBeenCalledWith('/zien');
    });

    it('navigates back via bottom button using referrer', () => {
        sessionStorage.setItem('zien_transcript_referrer', '/zien');
        render(<TranscriptPage />);
        const bottomBack = screen.getByText('← Back to your Zien');
        fireEvent.click(bottomBack);
        expect(mockPush).toHaveBeenCalledWith('/zien');
    });
});
