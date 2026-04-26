import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
import React from 'react';
import { OnboardingProvider, useOnboarding } from '@/context/OnboardingContext';
import { AuthProvider } from '@/context/AuthContext';

const mockPush = vi.fn();

vi.mock('next/navigation', () => ({
    useRouter: () => ({ push: mockPush, replace: vi.fn(), back: vi.fn(), prefetch: vi.fn() }),
    usePathname: () => '/zien',
}));

// Mock TypewriterText to render immediately for tests
vi.mock('@/components/ui/TypewriterText', () => ({
    TypewriterText: React.forwardRef(function TypewriterText({ text, style }: { text: string; style?: React.CSSProperties }, _ref: React.Ref<unknown>) {
        return <span style={style}>{text}</span>;
    }),
    TypewriterTextHandle: {} as { skip: () => void; isComplete: boolean },
}));

// Mock data layer — return authenticated state
vi.mock('@/lib/data/auth', () => ({
    getSession: vi.fn().mockResolvedValue({
        isAuthenticated: true,
        user: { name: 'Test', pronunciation: '', phoneNumber: '+11234567890' },
    }),
    signIn: vi.fn().mockResolvedValue(undefined),
    signOut: vi.fn().mockResolvedValue(undefined),
}));

import ZienHubPage from '@/app/zien/page';

const TEST_TRANSCRIPT = [
    { question: 'What are you grateful for today?', answer: 'I am grateful for the quiet morning I had before anyone else woke up. Just me and my coffee. It is rare and I notice I am calmer the rest of the day when I get that time to myself.' },
    { question: 'What did you do today?', answer: 'Worked on the pitch deck most of the morning.' },
];
const TEST_TODOS = [
    { id: '1', text: 'Finish the financial model', completed: false },
    { id: '2', text: 'Call mom', completed: false },
];

// Helper: injects test data into context before ZienHubPage renders
function StateSetter({ transcript, todoItems }: { transcript?: typeof TEST_TRANSCRIPT; todoItems?: typeof TEST_TODOS }) {
    const { setTranscript, setTodoItems } = useOnboarding();
    React.useEffect(() => {
        if (transcript) setTranscript(transcript);
        if (todoItems) setTodoItems(todoItems);
    }, []);
    return null;
}

function renderWithData(opts?: { transcript?: typeof TEST_TRANSCRIPT; todoItems?: typeof TEST_TODOS }) {
    return render(
        <AuthProvider>
            <OnboardingProvider>
                <StateSetter transcript={opts?.transcript ?? TEST_TRANSCRIPT} todoItems={opts?.todoItems ?? TEST_TODOS} />
                <ZienHubPage />
            </OnboardingProvider>
        </AuthProvider>
    );
}

function renderPlain() {
    return render(
        <AuthProvider>
            <OnboardingProvider>
                <ZienHubPage />
            </OnboardingProvider>
        </AuthProvider>
    );
}

describe('ZienHubPage', () => {
    beforeEach(() => {
        vi.useFakeTimers();
        mockPush.mockClear();
        (window.sessionStorage.getItem as ReturnType<typeof vi.fn>).mockReturnValue(null);
    });

    afterEach(() => {
        vi.useRealTimers();
    });

    it('renders narrative beats over time (first visit)', async () => {
        renderPlain();
        // Flush the async getSession promise
        await act(async () => {});

        act(() => { vi.advanceTimersByTime(1000); });
        expect(screen.getByText('Your check-ins are saved.')).toBeInTheDocument();

        act(() => { vi.advanceTimersByTime(2200); });
        expect(screen.getByText('Over time, they become a record —')).toBeInTheDocument();
    });

    it('skips to final state on returning visit', async () => {
        (window.sessionStorage.getItem as ReturnType<typeof vi.fn>).mockReturnValue('true');
        renderPlain();
        await act(async () => {});

        expect(screen.getByText('Your check-ins are saved.')).toBeInTheDocument();
        expect(screen.getByText('Your Zien.')).toBeInTheDocument();
        expect(screen.getByText('I want to be part of the 10 person pilot')).toBeInTheDocument();
    });

    it('shows transcript preview card', async () => {
        (window.sessionStorage.getItem as ReturnType<typeof vi.fn>).mockReturnValue('true');
        renderWithData();
        await act(async () => {});

        expect(screen.getByText('Your Transcript')).toBeInTheDocument();
        expect(screen.getByText((_content, element) => {
            return element?.tagName === 'H3' && (element?.textContent?.includes('What are you grateful for today') ?? false);
        })).toBeInTheDocument();
    });

    it('truncates long transcript answers to 120 chars', async () => {
        (window.sessionStorage.getItem as ReturnType<typeof vi.fn>).mockReturnValue('true');
        renderWithData();
        await act(async () => {});

        const previewText = screen.getByText((_content, element) => {
            return element?.tagName === 'P' && (element?.textContent?.includes('grateful for the quiet morning') ?? false);
        });
        expect(previewText.textContent).toContain('\u2026');
    });

    it('shows todo items', async () => {
        (window.sessionStorage.getItem as ReturnType<typeof vi.fn>).mockReturnValue('true');
        const { container } = renderWithData();
        await act(async () => {});
        expect(container.textContent).toContain('Finish the financial model');
        expect(container.textContent).toContain('Call mom');
    });

    it('toggles todo when checkbox is clicked', async () => {
        (window.sessionStorage.getItem as ReturnType<typeof vi.fn>).mockReturnValue('true');
        const { container } = renderWithData();
        await act(async () => {});
        const btn = screen.getByText('Finish the financial model').closest('button');
        fireEvent.click(btn!);
        // After toggle, the item should now show as completed (line-through)
        const label = screen.getByText('Finish the financial model');
        expect(label).toHaveStyle({ textDecoration: 'line-through' });
    });

    it('navigates to transcript on card click', async () => {
        (window.sessionStorage.getItem as ReturnType<typeof vi.fn>).mockReturnValue('true');
        renderWithData();
        await act(async () => {});
        fireEvent.click(screen.getByText('Tap to read full transcript'));
        expect(mockPush).toHaveBeenCalledWith('/zien/transcript');
    });

    it('opens pilot form on primary CTA click', async () => {
        (window.sessionStorage.getItem as ReturnType<typeof vi.fn>).mockReturnValue('true');
        const openSpy = vi.spyOn(window, 'open').mockImplementation(() => null);
        renderPlain();
        await act(async () => {});
        fireEvent.click(screen.getByText('I want to be part of the 10 person pilot'));
        expect(openSpy).toHaveBeenCalledWith('https://forms.google.com/PLACEHOLDER_PILOT_FORM', '_blank');
        openSpy.mockRestore();
    });

    it('triggers navigator.share on share click (when available)', async () => {
        (window.sessionStorage.getItem as ReturnType<typeof vi.fn>).mockReturnValue('true');
        const shareMock = vi.fn().mockResolvedValue(undefined);
        Object.defineProperty(navigator, 'share', { value: shareMock, writable: true, configurable: true });

        renderPlain();
        await act(async () => {});
        fireEvent.click(screen.getByText('Share this experience'));
        expect(shareMock).toHaveBeenCalledWith({
            title: 'Zien',
            text: "I just tried Zien \u2014 a 5-minute call that turns your thoughts into tomorrow's plan.",
            url: 'https://zien.app',
        });

        Object.defineProperty(navigator, 'share', { value: undefined, writable: true, configurable: true });
    });

    it('copies to clipboard when navigator.share is not available', async () => {
        (window.sessionStorage.getItem as ReturnType<typeof vi.fn>).mockReturnValue('true');
        Object.defineProperty(navigator, 'share', { value: undefined, writable: true, configurable: true });
        const clipboardMock = vi.fn().mockResolvedValue(undefined);
        Object.defineProperty(navigator, 'clipboard', {
            value: { writeText: clipboardMock },
            writable: true,
            configurable: true,
        });
        const alertMock = vi.spyOn(window, 'alert').mockImplementation(() => {});

        renderPlain();
        await act(async () => {});
        fireEvent.click(screen.getByText('Share this experience'));
        expect(clipboardMock).toHaveBeenCalledWith('https://zien.app');
        expect(alertMock).toHaveBeenCalledWith('Link copied to clipboard');

        alertMock.mockRestore();
    });

    it('handles navigator.share rejection gracefully', async () => {
        (window.sessionStorage.getItem as ReturnType<typeof vi.fn>).mockReturnValue('true');
        const shareMock = vi.fn().mockRejectedValue(new DOMException('cancelled', 'AbortError'));
        Object.defineProperty(navigator, 'share', { value: shareMock, writable: true, configurable: true });

        renderPlain();
        await act(async () => {});
        fireEvent.click(screen.getByText('Share this experience'));
        await act(async () => { await Promise.resolve(); });

        Object.defineProperty(navigator, 'share', { value: undefined, writable: true, configurable: true });
    });

    it('transitions through all phases to show extras', async () => {
        renderPlain();
        await act(async () => {});

        // allBeatsTime = 1000 + 5*2200 = 12000
        // + slideDelay 1400 + slideDuration 1000 + revealDelay 600 = 15000 total
        act(() => { vi.advanceTimersByTime(15000); });

        expect(screen.getByText('I want to be part of the 10 person pilot')).toBeInTheDocument();
        expect(screen.getByText('Share this experience')).toBeInTheDocument();
    });

    it('shows "No tasks extracted today." when todoItems is absent', async () => {
        (window.sessionStorage.getItem as ReturnType<typeof vi.fn>).mockReturnValue('true');
        // Render without setting any todo items — context default is null
        renderPlain();
        await act(async () => {});
        expect(screen.getByText('No tasks extracted today.')).toBeInTheDocument();
    });

    it('shows text todos button', async () => {
        (window.sessionStorage.getItem as ReturnType<typeof vi.fn>).mockReturnValue('true');
        const consoleSpy = vi.spyOn(console, 'log').mockImplementation(() => {});
        renderPlain();
        await act(async () => {});
        fireEvent.click(screen.getByText('text this to me'));
        expect(consoleSpy).toHaveBeenCalledWith('Texting todos...');
        consoleSpy.mockRestore();
    });

    it('opens todo edit drawer when "edit" button is clicked', async () => {
        (window.sessionStorage.getItem as ReturnType<typeof vi.fn>).mockReturnValue('true');
        renderWithData();
        await act(async () => {});
        // The "edit" button appears next to the todo list header
        const editBtn = screen.getByText('edit');
        fireEvent.click(editBtn);
        // TodoEditDrawer should now be visible (isOpen=true)
        expect(screen.getByText('to-do list')).toBeInTheDocument();
    });

    it('renders Home → button when showExtras is true', async () => {
        (window.sessionStorage.getItem as ReturnType<typeof vi.fn>).mockReturnValue('true');
        renderPlain();
        await act(async () => {});
        // showExtras=true because hasSeen=true — Home button should be present
        const homeBtn = screen.queryByText('Home →');
        // On non-mobile (matchMedia returns false), isMobile=false, so desktop button shows
        expect(homeBtn).toBeInTheDocument();
    });
});
