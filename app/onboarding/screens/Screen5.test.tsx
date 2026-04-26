import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
import React from 'react';
import { Screen5 } from '@/app/onboarding/screens/Screen5';

// Mock context
const mockSetName = vi.fn();
vi.mock('@/context/OnboardingContext', () => ({
    useOnboarding: () => ({
        setName: mockSetName,
        name: '',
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

describe('Screen5', () => {
    const mockOnNext = vi.fn();

    beforeEach(() => {
        vi.useFakeTimers();
        mockSetName.mockClear();
        mockOnNext.mockClear();
    });

    afterEach(() => {
        vi.useRealTimers();
    });

    it('renders name input', () => {
        render(<Screen5 onNext={mockOnNext} />);
        expect(screen.getByPlaceholderText('Your name')).toBeInTheDocument();
    });

    it('Next button is disabled when name empty', () => {
        render(<Screen5 onNext={mockOnNext} />);
        const nextBtn = screen.getByText('Next →');
        expect(nextBtn.closest('button')).toBeDisabled();
    });

    it('enables Next button when name entered', () => {
        render(<Screen5 onNext={mockOnNext} />);
        const input = screen.getByPlaceholderText('Your name');
        fireEvent.change(input, { target: { value: 'Alice' } });
        const nextBtn = screen.getByText('Next →');
        expect(nextBtn.closest('button')).not.toBeDisabled();
    });

    it('calls onNext when Next button clicked with name', async () => {
        render(<Screen5 onNext={mockOnNext} />);
        const input = screen.getByPlaceholderText('Your name');
        fireEvent.change(input, { target: { value: 'Alice' } });
        const nextBtn = screen.getByText('Next →');
        await act(async () => { fireEvent.click(nextBtn); });
        expect(mockSetName).toHaveBeenCalledWith('Alice');
        expect(mockOnNext).toHaveBeenCalled();
    });

    it('Enter key does not submit when skipAnimation is false', async () => {
        render(<Screen5 onNext={mockOnNext} />);
        const input = screen.getByPlaceholderText('Your name');
        fireEvent.change(input, { target: { value: 'Charlie' } });
        await act(async () => {
            fireEvent.keyDown(input, { key: 'Enter' });
        });
        // Should not submit since skipAnimation is false
        expect(mockOnNext).not.toHaveBeenCalled();
    });

    it('renders with skipAnimation true', () => {
        render(<Screen5 onNext={mockOnNext} skipAnimation />);
        expect(screen.getByPlaceholderText('Your name')).toBeInTheDocument();
    });
});
