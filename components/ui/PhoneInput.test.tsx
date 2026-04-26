import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import React from 'react';
import { PhoneInput } from '@/components/ui/PhoneInput';

describe('PhoneInput', () => {
    it('renders phone input with placeholder', () => {
        render(<PhoneInput value="" onChange={() => {}} />);
        expect(screen.getByPlaceholderText('(555) 000-0000')).toBeInTheDocument();
    });

    it('renders country code selector with default US +1', () => {
        render(<PhoneInput value="" onChange={() => {}} />);
        const select = screen.getByRole('combobox');
        expect(select).toHaveValue('+1');
    });

    it('calls onChange with sanitized value', () => {
        const onChange = vi.fn();
        render(<PhoneInput value="" onChange={onChange} />);
        const input = screen.getByPlaceholderText('(555) 000-0000');
        fireEvent.change(input, { target: { value: '555-123-4567' } });
        expect(onChange).toHaveBeenCalledWith('555-123-4567');
    });

    it('strips non-phone characters from input', () => {
        const onChange = vi.fn();
        render(<PhoneInput value="" onChange={onChange} />);
        const input = screen.getByPlaceholderText('(555) 000-0000');
        fireEvent.change(input, { target: { value: 'abc123' } });
        expect(onChange).toHaveBeenCalledWith('123');
    });

    it('calls onKeyDown when key is pressed', () => {
        const onKeyDown = vi.fn();
        render(<PhoneInput value="555" onChange={() => {}} onKeyDown={onKeyDown} />);
        const input = screen.getByPlaceholderText('(555) 000-0000');
        fireEvent.keyDown(input, { key: 'Enter' });
        expect(onKeyDown).toHaveBeenCalled();
    });

    it('handles country code change callback', () => {
        const onCountryCodeChange = vi.fn();
        render(<PhoneInput value="" onChange={() => {}} onCountryCodeChange={onCountryCodeChange} />);
        const select = screen.getByRole('combobox');
        fireEvent.change(select, { target: { value: '+1' } });
        expect(onCountryCodeChange).toHaveBeenCalledWith('+1');
    });

    it('auto-focuses when autoFocus is true', () => {
        render(<PhoneInput value="" onChange={() => {}} autoFocus />);
        const input = screen.getByPlaceholderText('(555) 000-0000');
        expect(document.activeElement).toBe(input);
    });

    it('handles focus and blur on input', () => {
        render(<PhoneInput value="" onChange={() => {}} />);
        const input = screen.getByPlaceholderText('(555) 000-0000');
        fireEvent.focus(input);
        fireEvent.blur(input);
        // Should not throw
    });

    it('renders without onCountryCodeChange callback', () => {
        render(<PhoneInput value="" onChange={() => {}} />);
        const select = screen.getByRole('combobox');
        fireEvent.change(select, { target: { value: '+1' } });
        // Should not throw even without callback
    });
});
