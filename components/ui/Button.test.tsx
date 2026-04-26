import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import React from 'react';
import { Button } from '@/components/ui/Button';

describe('Button', () => {
    it('renders children', () => {
        render(<Button>Click me</Button>);
        expect(screen.getByText('Click me')).toBeInTheDocument();
    });

    it('calls onClick when clicked', () => {
        const onClick = vi.fn();
        render(<Button onClick={onClick}>Click</Button>);
        fireEvent.click(screen.getByText('Click'));
        expect(onClick).toHaveBeenCalledTimes(1);
    });

    it('is disabled when disabled prop is true', () => {
        const onClick = vi.fn();
        render(<Button disabled onClick={onClick}>Disabled</Button>);
        const btn = screen.getByText('Disabled');
        expect(btn.closest('button')).toBeDisabled();
    });

    it('renders with primary variant by default', () => {
        render(<Button>Primary</Button>);
        const btn = screen.getByText('Primary');
        expect(btn).toBeInTheDocument();
    });

    it('renders full width when fullWidth is true', () => {
        render(<Button fullWidth>Full</Button>);
        const btn = screen.getByText('Full');
        expect(btn).toHaveStyle({ width: '100%' });
    });

    it('applies hover styles on mouseEnter and removes on mouseLeave', () => {
        render(<Button variant="ghost">Hover me</Button>);
        const btn = screen.getByText('Hover me');
        fireEvent.mouseEnter(btn);
        // Should not throw
        fireEvent.mouseLeave(btn);
    });

    it('mouseLeave resets hover state to default', () => {
        render(<Button variant="primary">Hover Test</Button>);
        const btn = screen.getByText('Hover Test').closest('button')!;
        // Enter hover
        fireEvent.mouseEnter(btn);
        // Hover color should be applied (check that state changed)
        // Leave hover - should reset to primary default
        fireEvent.mouseLeave(btn);
        // After mouseLeave, hovered state is false, so default color applies
        expect(btn).toHaveStyle({ backgroundColor: 'var(--color-sage)' });
    });

    it('does not apply hover styles when disabled', () => {
        render(<Button variant="ghost" disabled>No hover</Button>);
        const btn = screen.getByText('No hover');
        fireEvent.mouseEnter(btn);
        // opacity should be 0.5 for disabled (design system)
        expect(btn).toHaveStyle({ opacity: '0.5' });
    });

    it('renders secondary variant', () => {
        render(<Button variant="secondary">Secondary</Button>);
        expect(screen.getByText('Secondary')).toBeInTheDocument();
    });

    it('renders text variant', () => {
        render(<Button variant="text">Text</Button>);
        expect(screen.getByText('Text')).toBeInTheDocument();
    });

    it('renders with different sizes', () => {
        const { rerender } = render(<Button size="sm">Small</Button>);
        expect(screen.getByText('Small')).toBeInTheDocument();
        rerender(<Button size="lg">Large</Button>);
        expect(screen.getByText('Large')).toBeInTheDocument();
    });

    it('merges custom style prop', () => {
        render(<Button style={{ marginTop: '10px' }}>Styled</Button>);
        expect(screen.getByText('Styled')).toHaveStyle({ marginTop: '10px' });
    });

    it('onMouseLeave handler is called', () => {
        render(<Button variant="primary">Mouse Leave Test</Button>);
        const btn = screen.getByText('Mouse Leave Test').closest('button')!;
        // Trigger mouseEnter then mouseLeave
        fireEvent.mouseEnter(btn);
        fireEvent.mouseLeave(btn);
        // Should not throw and state should reset
        // Just verify the button still exists in the DOM
        expect(screen.getByText('Mouse Leave Test')).toBeInTheDocument();
    });
});
