import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, act } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import React from 'react';
import { OnboardingProvider, useOnboarding } from '@/context/OnboardingContext';

// Helper component that exposes context values for testing
function TestConsumer({ onRender }: { onRender: (ctx: ReturnType<typeof useOnboarding>) => void }) {
    const ctx = useOnboarding();
    React.useEffect(() => { onRender(ctx); });
    return (
        <div>
            <span data-testid="step">{ctx.step}</span>
            <span data-testid="name">{ctx.name}</span>
            <span data-testid="pronunciation">{ctx.pronunciation}</span>
            <span data-testid="phoneNumber">{ctx.phoneNumber}</span>
            <span data-testid="phoneVerified">{String(ctx.phoneVerified)}</span>
            <span data-testid="callCompleted">{String(ctx.callCompleted)}</span>
            <span data-testid="todoCount">{ctx.todoItems?.length ?? 'null'}</span>
            <span data-testid="transcriptCount">{ctx.transcript?.length ?? 'null'}</span>
        </div>
    );
}

describe('OnboardingContext', () => {
    beforeEach(() => {
        (window.sessionStorage.clear as unknown as () => void)();
        (window.sessionStorage.getItem as ReturnType<typeof vi.fn>).mockReturnValue(null);
    });

    it('provides default state', () => {
        let captured: ReturnType<typeof useOnboarding> | null = null;
        render(
            <OnboardingProvider>
                <TestConsumer onRender={ctx => { captured = ctx; }} />
            </OnboardingProvider>
        );
        expect(screen.getByTestId('step').textContent).toBe('1');
        expect(screen.getByTestId('name').textContent).toBe('');
        expect(screen.getByTestId('phoneVerified').textContent).toBe('false');
        expect(screen.getByTestId('todoCount').textContent).toBe('null');
    });

    it('throws when useOnboarding is used outside provider', () => {
        const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
        expect(() => {
            render(<TestConsumer onRender={() => {}} />);
        }).toThrow('useOnboarding must be used within OnboardingProvider');
        spy.mockRestore();
    });

    it('setName updates name', () => {
        let ctx: ReturnType<typeof useOnboarding> | null = null;
        render(
            <OnboardingProvider>
                <TestConsumer onRender={c => { ctx = c; }} />
            </OnboardingProvider>
        );
        act(() => { ctx!.setName('Alice'); });
        expect(screen.getByTestId('name').textContent).toBe('Alice');
    });

    it('setPronunciation updates pronunciation', () => {
        let ctx: ReturnType<typeof useOnboarding> | null = null;
        render(
            <OnboardingProvider>
                <TestConsumer onRender={c => { ctx = c; }} />
            </OnboardingProvider>
        );
        act(() => { ctx!.setPronunciation('AL-iss'); });
        expect(screen.getByTestId('pronunciation').textContent).toBe('AL-iss');
    });

    it('setPhoneNumber updates phoneNumber', () => {
        let ctx: ReturnType<typeof useOnboarding> | null = null;
        render(
            <OnboardingProvider>
                <TestConsumer onRender={c => { ctx = c; }} />
            </OnboardingProvider>
        );
        act(() => { ctx!.setPhoneNumber('+15551234567'); });
        expect(screen.getByTestId('phoneNumber').textContent).toBe('+15551234567');
    });

    it('setPhoneVerified updates phoneVerified', () => {
        let ctx: ReturnType<typeof useOnboarding> | null = null;
        render(
            <OnboardingProvider>
                <TestConsumer onRender={c => { ctx = c; }} />
            </OnboardingProvider>
        );
        act(() => { ctx!.setPhoneVerified(true); });
        expect(screen.getByTestId('phoneVerified').textContent).toBe('true');
    });

    it('setCallCompleted updates callCompleted', () => {
        let ctx: ReturnType<typeof useOnboarding> | null = null;
        render(
            <OnboardingProvider>
                <TestConsumer onRender={c => { ctx = c; }} />
            </OnboardingProvider>
        );
        act(() => { ctx!.setCallCompleted(true); });
        expect(screen.getByTestId('callCompleted').textContent).toBe('true');
    });

    it('setTranscript updates transcript', () => {
        let ctx: ReturnType<typeof useOnboarding> | null = null;
        render(
            <OnboardingProvider>
                <TestConsumer onRender={c => { ctx = c; }} />
            </OnboardingProvider>
        );
        act(() => {
            ctx!.setTranscript([{ question: 'Q1', answer: 'A1' }]);
        });
        expect(screen.getByTestId('transcriptCount').textContent).toBe('1');
    });

    it('setTodoItems and toggleTodo work correctly', () => {
        let ctx: ReturnType<typeof useOnboarding> | null = null;
        render(
            <OnboardingProvider>
                <TestConsumer onRender={c => { ctx = c; }} />
            </OnboardingProvider>
        );
        act(() => {
            ctx!.setTodoItems([
                { id: '1', text: 'Task 1', completed: false },
                { id: '2', text: 'Task 2', completed: false },
            ]);
        });
        expect(screen.getByTestId('todoCount').textContent).toBe('2');

        // Toggle first item
        act(() => { ctx!.toggleTodo('1'); });
        expect(ctx!.todoItems![0].completed).toBe(true);
        expect(ctx!.todoItems![1].completed).toBe(false);

        // Toggle back
        act(() => { ctx!.toggleTodo('1'); });
        expect(ctx!.todoItems![0].completed).toBe(false);
    });

    it('toggleTodo is a no-op when todoItems is null', () => {
        let ctx: ReturnType<typeof useOnboarding> | null = null;
        render(
            <OnboardingProvider>
                <TestConsumer onRender={c => { ctx = c; }} />
            </OnboardingProvider>
        );
        // todoItems starts as null, toggle should not throw
        act(() => { ctx!.toggleTodo('nonexistent'); });
        expect(screen.getByTestId('todoCount').textContent).toBe('null');
    });

    it('setStep bounds step between 1 and 11', () => {
        let ctx: ReturnType<typeof useOnboarding> | null = null;
        render(
            <OnboardingProvider>
                <TestConsumer onRender={c => { ctx = c; }} />
            </OnboardingProvider>
        );
        // Set to 5
        act(() => { ctx!.setStep(5); });
        expect(screen.getByTestId('step').textContent).toBe('5');

        // Try to go below 1
        act(() => { ctx!.setStep(0); });
        expect(screen.getByTestId('step').textContent).toBe('1');

        // Try to go above 11
        act(() => { ctx!.setStep(15); });
        expect(screen.getByTestId('step').textContent).toBe('11');

        // Function updater
        act(() => { ctx!.setStep(s => s - 1); });
        expect(screen.getByTestId('step').textContent).toBe('10');
    });

    it('resetOnboarding resets all state to defaults', () => {
        let ctx: ReturnType<typeof useOnboarding> | null = null;
        render(
            <OnboardingProvider>
                <TestConsumer onRender={c => { ctx = c; }} />
            </OnboardingProvider>
        );
        // Set some state
        act(() => {
            ctx!.setName('Alice');
            ctx!.setPhoneNumber('+15551234567');
            ctx!.setStep(5);
        });
        expect(screen.getByTestId('name').textContent).toBe('Alice');
        expect(screen.getByTestId('step').textContent).toBe('5');

        // Reset
        act(() => { ctx!.resetOnboarding(); });
        expect(screen.getByTestId('name').textContent).toBe('');
        expect(screen.getByTestId('phoneNumber').textContent).toBe('');
        expect(screen.getByTestId('step').textContent).toBe('1');
    });
});
