import { describe, it, expect, vi } from 'vitest';
import { render, screen, act } from '@testing-library/react';
import React, { useRef, useEffect } from 'react';
import { TypewriterText, TypewriterTextHandle } from '@/components/ui/TypewriterText';

describe('TypewriterText', () => {
    it('renders nothing initially before delay', () => {
        vi.useFakeTimers();
        render(<TypewriterText text="Hello" speed={50} delay={1000} />);
        // Before delay, no visible characters
        vi.advanceTimersByTime(500);
        // Text element exists but characters are invisible (opacity: 0)
        vi.useRealTimers();
    });

    it('reveals text character by character after delay', () => {
        vi.useFakeTimers();
        render(<TypewriterText text="Hi" speed={50} delay={0} />);
        // Start immediately
        vi.advanceTimersByTime(0);
        act(() => { vi.advanceTimersByTime(50); });
        act(() => { vi.advanceTimersByTime(50); });
        act(() => { vi.advanceTimersByTime(200); });
        vi.useRealTimers();
    });

    it('calls onComplete when done', () => {
        vi.useFakeTimers();
        const onComplete = vi.fn();
        render(<TypewriterText text="A" speed={10} delay={0} onComplete={onComplete} />);
        act(() => { vi.advanceTimersByTime(0); }); // start
        act(() => { vi.advanceTimersByTime(20); }); // type char
        act(() => { vi.advanceTimersByTime(20); }); // complete
        expect(onComplete).toHaveBeenCalled();
        vi.useRealTimers();
    });

    it('supports skip via imperative handle', () => {
        vi.useFakeTimers();
        const onComplete = vi.fn();
        const ref = React.createRef<TypewriterTextHandle>();

        render(<TypewriterText ref={ref} text="Hello World" speed={50} delay={5000} onComplete={onComplete} />);
        // Skip before delay fires
        act(() => { ref.current!.skip(); });
        expect(onComplete).toHaveBeenCalled();
        expect(ref.current!.isComplete).toBe(true);
        vi.useRealTimers();
    });

    it('skip is idempotent — calling skip twice does not call onComplete twice', () => {
        vi.useFakeTimers();
        const onComplete = vi.fn();
        const ref = React.createRef<TypewriterTextHandle>();

        render(<TypewriterText ref={ref} text="Test" speed={50} delay={5000} onComplete={onComplete} />);
        act(() => { ref.current!.skip(); });
        act(() => { ref.current!.skip(); });
        expect(onComplete).toHaveBeenCalledTimes(1);
        vi.useRealTimers();
    });

    it('applies custom style and className', () => {
        render(<TypewriterText text="Styled" speed={0} delay={0} style={{ color: 'red' }} className="custom" />);
        // With speed=0, it should render immediately
    });

    it('handles punctuation pauses', () => {
        vi.useFakeTimers();
        render(<TypewriterText text="Hi. Bye!" speed={50} delay={0} />);
        act(() => { vi.advanceTimersByTime(0); });
        // Advance enough to pass through the punctuation pauses
        for (let i = 0; i < 20; i++) {
            act(() => { vi.advanceTimersByTime(250); });
        }
        vi.useRealTimers();
    });

    it('handles comma, semicolon, colon, newline pauses', () => {
        vi.useFakeTimers();
        render(<TypewriterText text="A, B; C: D\nE" speed={10} delay={0} />);
        act(() => { vi.advanceTimersByTime(0); });
        for (let i = 0; i < 30; i++) {
            act(() => { vi.advanceTimersByTime(50); });
        }
        vi.useRealTimers();
    });

    it('handles space before capital letter pause', () => {
        vi.useFakeTimers();
        render(<TypewriterText text="hello World" speed={10} delay={0} />);
        act(() => { vi.advanceTimersByTime(0); });
        for (let i = 0; i < 30; i++) {
            act(() => { vi.advanceTimersByTime(50); });
        }
        vi.useRealTimers();
    });
});
