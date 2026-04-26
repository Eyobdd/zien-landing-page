import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, act, fireEvent, waitFor } from '@testing-library/react';
import React from 'react';

const mockPush = vi.fn();
vi.mock('next/navigation', () => ({
    useRouter: () => ({ push: mockPush, replace: vi.fn(), back: vi.fn(), prefetch: vi.fn() }),
    usePathname: () => '/processing',
}));

const mockSetTranscript = vi.fn();
const mockSetTodoItems = vi.fn();
vi.mock('@/context/OnboardingContext', () => ({
    useOnboarding: () => ({
        setTranscript: mockSetTranscript,
        setTodoItems: mockSetTodoItems,
    }),
}));

const mockFetchResults = vi.fn();
vi.mock('@/hooks/useProcessing', () => ({
    useProcessing: () => ({ fetchResults: mockFetchResults }),
}));

import ProcessingPage from '@/app/processing/page';

describe('ProcessingPage', () => {
    beforeEach(() => {
        vi.useFakeTimers();
        mockPush.mockClear();
        mockSetTranscript.mockClear();
        mockSetTodoItems.mockClear();
        mockFetchResults.mockReset();
    });

    afterEach(() => {
        vi.useRealTimers();
    });

    it('renders the initial phase message', () => {
        mockFetchResults.mockReturnValue(new Promise(() => {})); // never resolves
        render(<ProcessingPage />);
        expect(screen.getByText('Your call has been initiated\u2026')).toBeInTheDocument();
    });

    it('transitions through call phases', async () => {
        mockFetchResults.mockReturnValue(new Promise(() => {}));
        render(<ProcessingPage />);

        // Phase 1: initiating
        expect(screen.getByText('Your call has been initiated\u2026')).toBeInTheDocument();

        // Phase 2: calling (after 2s)
        act(() => { vi.advanceTimersByTime(2000); });
        expect(screen.getByText('Your call is underway\u2026')).toBeInTheDocument();

        // Phase 3: processing (after 7s total)
        act(() => { vi.advanceTimersByTime(5000); });
        expect(screen.getByText('Turning your words into a plan\u2026')).toBeInTheDocument();
    });

    it('navigates to /zien after results are ready and processing phase', async () => {
        const mockResults = {
            transcript: [{ question: 'Q', answer: 'A' }],
            todoItems: [{ id: '1', text: 'T', completed: false }],
        };
        mockFetchResults.mockResolvedValue(mockResults);

        render(<ProcessingPage />);

        // Let fetchResults resolve
        await act(async () => { vi.advanceTimersByTime(0); });
        await act(async () => { await Promise.resolve(); });

        // Advance to processing phase
        act(() => { vi.advanceTimersByTime(7000); });

        // Context setters should have been called
        expect(mockSetTranscript).toHaveBeenCalledWith(mockResults.transcript);
        expect(mockSetTodoItems).toHaveBeenCalledWith(mockResults.todoItems);

        // Wait for navigation delay (3s after processing phase + results ready)
        act(() => { vi.advanceTimersByTime(3000); });
        expect(mockPush).toHaveBeenCalledWith('/zien');
    });

    it('does not navigate if results are not ready when processing phase starts', () => {
        mockFetchResults.mockReturnValue(new Promise(() => {})); // never resolves
        render(<ProcessingPage />);

        act(() => { vi.advanceTimersByTime(7000); }); // reach processing phase
        act(() => { vi.advanceTimersByTime(5000); }); // wait extra

        expect(mockPush).not.toHaveBeenCalled();
    });

    it('shows error UI when fetchResults rejects', async () => {
        mockFetchResults.mockRejectedValue(new Error('Network error'));
        render(<ProcessingPage />);

        // Let the error propagate
        await act(async () => { vi.advanceTimersByTime(0); });
        await act(async () => { await Promise.resolve(); });

        // Should show error message
        expect(screen.getByText('Something went wrong.')).toBeInTheDocument();
    });

    it('shows retry button on error', async () => {
        mockFetchResults.mockRejectedValue(new Error('Network error'));
        render(<ProcessingPage />);

        await act(async () => { vi.advanceTimersByTime(0); });
        await act(async () => { await Promise.resolve(); });

        // Should show retry button
        const retryBtn = screen.getByRole('button', { name: /try again/i });
        expect(retryBtn).toBeInTheDocument();
    });

    it('retries fetch when Try again clicked', async () => {
        mockFetchResults.mockRejectedValueOnce(new Error('Network error'));
        const mockResults = { transcript: [], todoItems: [] };
        mockFetchResults.mockResolvedValueOnce(mockResults);
        render(<ProcessingPage />);

        await act(async () => { vi.advanceTimersByTime(0); });
        await act(async () => { await Promise.resolve(); });

        const retryBtn = screen.getByRole('button', { name: /try again/i });
        
        // Click retry - this should trigger a new fetch
        await act(async () => {
            fireEvent.click(retryBtn);
            vi.advanceTimersByTime(0);
        });
        
        // Verify fetchResults was called twice (initial + retry)
        expect(mockFetchResults).toHaveBeenCalledTimes(2);
    });
});
