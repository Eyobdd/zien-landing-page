import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import React from 'react';
import { Checkbox } from '@/components/ui/Checkbox';

describe('Checkbox', () => {
    it('renders unchecked state with label', () => {
        render(<Checkbox id="t1" label="Buy milk" checked={false} onChange={() => {}} />);
        expect(screen.getByText('Buy milk')).toBeInTheDocument();
    });

    it('renders checked state with line-through', () => {
        render(<Checkbox id="t1" label="Buy milk" checked={true} onChange={() => {}} />);
        const label = screen.getByText('Buy milk');
        expect(label).toHaveStyle({ textDecoration: 'line-through' });
    });

    it('calls onChange when clicked', () => {
        const onChange = vi.fn();
        render(<Checkbox id="t1" label="Buy milk" checked={false} onChange={onChange} />);
        fireEvent.click(screen.getByText('Buy milk'));
        expect(onChange).toHaveBeenCalledTimes(1);
    });

    it('renders checkmark SVG when checked', () => {
        const { container } = render(<Checkbox id="t1" label="Done" checked={true} onChange={() => {}} />);
        expect(container.querySelector('svg')).toBeInTheDocument();
    });

    it('does not render checkmark SVG when unchecked', () => {
        const { container } = render(<Checkbox id="t1" label="Done" checked={false} onChange={() => {}} />);
        expect(container.querySelector('svg')).not.toBeInTheDocument();
    });
});
