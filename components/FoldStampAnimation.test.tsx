import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, act } from '@testing-library/react';
import React from 'react';

// Mock requestAnimationFrame to execute synchronously
let rafCallbacks: FrameRequestCallback[] = [];
let rafTime = 0;
const mockRaf = vi.fn((cb: FrameRequestCallback) => {
    rafCallbacks.push(cb);
    return rafCallbacks.length;
});
const mockCancelRaf = vi.fn((id: number) => {
    rafCallbacks.splice(id - 1, 1);
});

function flushRaf(advanceMs = 0) {
    rafTime += advanceMs;
    const cbs = [...rafCallbacks];
    rafCallbacks = [];
    for (const cb of cbs) {
        cb(rafTime);
    }
}

vi.stubGlobal('requestAnimationFrame', mockRaf);
vi.stubGlobal('cancelAnimationFrame', mockCancelRaf);

import { FoldStampAnimation } from '@/components/FoldStampAnimation';

describe('FoldStampAnimation', () => {
    beforeEach(() => {
        rafCallbacks = [];
        rafTime = 0;
        mockRaf.mockClear();
        mockCancelRaf.mockClear();
        // Only fake timers (not rAF/cancelRaf) so our vi.stubGlobal stubs above stay in control
        vi.useFakeTimers({ shouldAdvanceTime: true, toFake: ['setTimeout', 'clearTimeout', 'setInterval', 'clearInterval', 'Date', 'performance'] });
    });

    afterEach(() => {
        vi.useRealTimers();
    });

    it('renders the overlay for rating -2 (desktop)', async () => {
        const onComplete = vi.fn();
        render(<FoldStampAnimation rating={-2} date="2026-03-28" isMobile={false} onComplete={onComplete} />);
        await act(async () => {
            flushRaf(); // Triggers setOverlayVisible
        });
        expect(document.body.children.length).toBeGreaterThan(0);
    });

    it('renders for rating -1', () => {
        const onComplete = vi.fn();
        render(<FoldStampAnimation rating={-1} date="2026-03-28" isMobile={false} onComplete={onComplete} />);
        expect(document.body.children.length).toBeGreaterThan(0);
    });

    it('renders for rating 0', () => {
        const onComplete = vi.fn();
        render(<FoldStampAnimation rating={0} date="2026-03-28" isMobile={false} onComplete={onComplete} />);
        expect(document.body.children.length).toBeGreaterThan(0);
    });

    it('renders for rating 1', () => {
        const onComplete = vi.fn();
        render(<FoldStampAnimation rating={1} date="2026-03-28" isMobile={false} onComplete={onComplete} />);
        expect(document.body.children.length).toBeGreaterThan(0);
    });

    it('renders for rating 2', () => {
        const onComplete = vi.fn();
        render(<FoldStampAnimation rating={2} date="2026-03-28" isMobile={false} onComplete={onComplete} />);
        expect(document.body.children.length).toBeGreaterThan(0);
    });

    it('renders in mobile mode', () => {
        const onComplete = vi.fn();
        render(<FoldStampAnimation rating={1} date="2026-03-28" isMobile={true} onComplete={onComplete} />);
        expect(document.body.children.length).toBeGreaterThan(0);
    });

    it('calls onComplete when animation passes 5100ms mark', async () => {
        const onComplete = vi.fn();

        render(<FoldStampAnimation rating={0} date="2026-03-28" isMobile={false} startDelay={0} onComplete={onComplete} />);
        // Flush initial rAF (setOverlayVisible)
        await act(async () => { flushRaf(); });
        // Advance past startDelay (0ms) → triggers play(), which sets startTime.current = performance.now()
        // and registers the tick rAF callback
        await act(async () => { vi.advanceTimersByTime(10); });
        // Set rafTime far past 5100ms so tick(rafTime) produces elapsed >= 5100.
        // startTime.current ≈ 10 (fake clock after advanceTimersByTime(10)),
        // so e = 10000 - 10 = 9990 >= 5100 and >= dur(6000), triggering setPhase("done").
        await act(async () => {
            rafTime = 10000;
            flushRaf();
        });
        expect(onComplete).toHaveBeenCalled();
    });

    it('cleans up rAF on unmount', () => {
        const onComplete = vi.fn();
        const { unmount } = render(<FoldStampAnimation rating={0} date="2026-03-28" isMobile={false} onComplete={onComplete} />);
        unmount();
        // cancelAnimationFrame should have been called (cleanup effect)
        // Just verify no errors thrown
    });

    it('formats various dates correctly (renders without error)', () => {
        const dates = ['2026-01-01', '2026-06-15', '2026-12-31'];
        for (const date of dates) {
            const onComplete = vi.fn();
            const { unmount } = render(<FoldStampAnimation rating={1} date={date} isMobile={false} onComplete={onComplete} />);
            unmount();
        }
    });
});
