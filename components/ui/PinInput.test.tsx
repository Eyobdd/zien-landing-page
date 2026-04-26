import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import React from 'react';
import { PinInput } from '@/components/ui/PinInput';

describe('PinInput', () => {
    it('renders 6 input fields by default', () => {
        render(<PinInput value="" onChange={() => {}} />);
        const inputs = screen.getAllByRole('textbox');
        expect(inputs).toHaveLength(6);
    });

    it('renders custom number of inputs', () => {
        render(<PinInput value="" onChange={() => {}} length={4} />);
        const inputs = screen.getAllByRole('textbox');
        expect(inputs).toHaveLength(4);
    });

    it('displays existing digits', () => {
        render(<PinInput value="12" onChange={() => {}} />);
        const inputs = screen.getAllByRole('textbox');
        expect(inputs[0]).toHaveValue('1');
        expect(inputs[1]).toHaveValue('2');
        expect(inputs[2]).toHaveValue('');
    });

    it('calls onChange when digit is entered', () => {
        const onChange = vi.fn();
        render(<PinInput value="" onChange={onChange} />);
        const inputs = screen.getAllByRole('textbox');
        fireEvent.change(inputs[0], { target: { value: '5' } });
        expect(onChange).toHaveBeenCalledWith('5');
    });

    it('calls onComplete when all digits are entered', () => {
        const onComplete = vi.fn();
        const onChange = vi.fn();
        render(<PinInput value="12345" onChange={onChange} onComplete={onComplete} />);
        const inputs = screen.getAllByRole('textbox');
        fireEvent.change(inputs[5], { target: { value: '6' } });
        expect(onComplete).toHaveBeenCalledWith('123456');
    });

    it('handles backspace on empty digit to go to previous', () => {
        const onChange = vi.fn();
        render(<PinInput value="1" onChange={onChange} />);
        const inputs = screen.getAllByRole('textbox');
        fireEvent.keyDown(inputs[1], { key: 'Backspace' });
        expect(onChange).toHaveBeenCalledWith('');
    });

    it('does not go back on backspace when at first digit', () => {
        const onChange = vi.fn();
        render(<PinInput value="" onChange={onChange} />);
        const inputs = screen.getAllByRole('textbox');
        fireEvent.keyDown(inputs[0], { key: 'Backspace' });
        expect(onChange).not.toHaveBeenCalled();
    });

    it('ignores non-digit input', () => {
        const onChange = vi.fn();
        render(<PinInput value="" onChange={onChange} />);
        const inputs = screen.getAllByRole('textbox');
        fireEvent.change(inputs[0], { target: { value: 'a' } });
        expect(onChange).not.toHaveBeenCalled();
    });

    it('handles focus and blur for styling', () => {
        render(<PinInput value="" onChange={() => {}} />);
        const inputs = screen.getAllByRole('textbox');
        fireEvent.focus(inputs[2]);
        fireEvent.blur(inputs[2]);
        // Should not throw
    });

    it('auto-focuses first digit on mount', () => {
        vi.useFakeTimers();
        render(<PinInput value="" onChange={() => {}} />);
        vi.advanceTimersByTime(500);
        const inputs = screen.getAllByRole('textbox');
        expect(document.activeElement).toBe(inputs[0]);
        vi.useRealTimers();
    });

    it('renders error state', () => {
        render(<PinInput value="" onChange={() => {}} error />);
        const inputs = screen.getAllByRole('textbox');
        // Error border styling is applied; just check it renders without crashing
        expect(inputs).toHaveLength(6);
    });

    it('selects text on focus', () => {
        render(<PinInput value="123456" onChange={() => {}} />);
        const inputs = screen.getAllByRole('textbox');
        const selectSpy = vi.spyOn(inputs[0] as unknown as HTMLInputElement, 'select');
        fireEvent.focus(inputs[0]);
        expect(selectSpy).toHaveBeenCalled();
    });

    it('handles blur event', () => {
        const onChange = vi.fn();
        render(<PinInput value="" onChange={onChange} />);
        const inputs = screen.getAllByRole('textbox');
        fireEvent.focus(inputs[0]);
        fireEvent.blur(inputs[0]);
        // Should not throw - blur handler runs without error
        expect(onChange).not.toHaveBeenCalled();
    });
});
