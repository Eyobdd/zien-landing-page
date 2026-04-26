import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import React from 'react';
import { Input } from '@/components/ui/Input';

describe('Input', () => {
    it('renders with label', () => {
        render(<Input label="Name" />);
        expect(screen.getByText('Name')).toBeInTheDocument();
    });

    it('renders with hint', () => {
        render(<Input hint="Enter your name" />);
        expect(screen.getByText('Enter your name')).toBeInTheDocument();
    });

    it('renders with error and hides hint', () => {
        render(<Input hint="Hint text" error="Required" />);
        expect(screen.getByText('Required')).toBeInTheDocument();
        expect(screen.queryByText('Hint text')).not.toBeInTheDocument();
    });

    it('handles focus and blur', () => {
        render(<Input label="Focus test" />);
        const input = screen.getByRole('textbox');
        fireEvent.focus(input);
        fireEvent.blur(input);
        // Should not throw
    });

    it('renders minimal variant by default', () => {
        render(<Input />);
        const input = screen.getByRole('textbox');
        expect(input).toBeInTheDocument();
    });

    it('renders standard variant', () => {
        render(<Input variant="standard" />);
        const input = screen.getByRole('textbox');
        expect(input).toBeInTheDocument();
    });

    it('passes through native input props', () => {
        render(<Input placeholder="Type here" />);
        expect(screen.getByPlaceholderText('Type here')).toBeInTheDocument();
    });

    it('merges custom style', () => {
        render(<Input style={{ color: 'red' }} />);
        const input = screen.getByRole('textbox');
        expect(input).toHaveStyle({ color: 'rgb(255, 0, 0)' });
    });
});
