import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
import React from 'react';
import { Screen6 } from '@/app/onboarding/screens/Screen6';

// Mock context
const mockSetPronunciation = vi.fn();
vi.mock('@/context/OnboardingContext', () => ({
    useOnboarding: () => ({
        setPronunciation: mockSetPronunciation,
        pronunciation: '',
    }),
}));

// Mock Input to capture onKeyDown
vi.mock('@/components/ui/Input', () => ({
    Input: ({ value, onChange, onKeyDown, placeholder }: { value: string; onChange: (e: React.ChangeEvent<HTMLInputElement>) => void; onKeyDown?: (e: React.KeyboardEvent) => void; placeholder?: string }) => (
        <input
            data-testid="input-mock"
            value={value}
            onChange={onChange}
            onKeyDown={onKeyDown}
            placeholder={placeholder}
        />
    ),
}));

// Mock TypewriterText
vi.mock('@/components/ui/TypewriterText', () => ({
    TypewriterText: ({ text }: { text: string }) => <span>{text}</span>,
}));

describe('Screen6', () => {
    const mockOnNext = vi.fn();

    beforeEach(() => {
        vi.useFakeTimers();
        mockSetPronunciation.mockClear();
        mockOnNext.mockClear();
    });

    afterEach(() => {
        vi.useRealTimers();
    });

    it('renders pronunciation input', () => {
        render(<Screen6 onNext={mockOnNext} />);
        expect(screen.getByPlaceholderText('How should we say it?')).toBeInTheDocument();
    });

    it('Next button is disabled when pronunciation empty', () => {
        render(<Screen6 onNext={mockOnNext} />);
        const nextBtn = screen.getByText('Next →');
        expect(nextBtn.closest('button')).toBeDisabled();
    });

    it('enables Next button when pronunciation entered', () => {
        render(<Screen6 onNext={mockOnNext} />);
        const input = screen.getByPlaceholderText('How should we say it?');
        fireEvent.change(input, { target: { value: 'AY-ob' } });
        const nextBtn = screen.getByText('Next →');
        expect(nextBtn.closest('button')).not.toBeDisabled();
    });

    it('calls onNext when Next button clicked with pronunciation', async () => {
        render(<Screen6 onNext={mockOnNext} />);
        const input = screen.getByPlaceholderText('How should we say it?');
        fireEvent.change(input, { target: { value: 'AY-ob' } });
        const nextBtn = screen.getByText('Next →');
        await act(async () => { fireEvent.click(nextBtn); });
        expect(mockSetPronunciation).toHaveBeenCalledWith('AY-ob');
        expect(mockOnNext).toHaveBeenCalled();
    });

    it('Enter key does not submit when skipAnimation is false', async () => {
        render(<Screen6 onNext={mockOnNext} />);
        const input = screen.getByPlaceholderText('How should we say it?');
        fireEvent.change(input, { target: { value: 'AY-ob' } });
        await act(async () => {
            fireEvent.keyDown(input, { key: 'Enter' });
        });
        // Should not submit since skipAnimation is false
        expect(mockOnNext).not.toHaveBeenCalled();
    });

    it('renders with skipAnimation true', () => {
        render(<Screen6 onNext={mockOnNext} skipAnimation />);
        expect(screen.getByPlaceholderText('How should we say it?')).toBeInTheDocument();
    });
});
