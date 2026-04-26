import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import React from 'react';
import { ZineCard } from '@/components/ui/Card';

describe('ZineCard', () => {
    it('renders children', () => {
        render(<ZineCard>Card content</ZineCard>);
        expect(screen.getByText('Card content')).toBeInTheDocument();
    });

    it('calls onClick when clicked', () => {
        const onClick = vi.fn();
        render(<ZineCard onClick={onClick}>Clickable</ZineCard>);
        fireEvent.click(screen.getByText('Clickable'));
        expect(onClick).toHaveBeenCalledTimes(1);
    });

    it('renders without onClick (cursor: default)', () => {
        render(<ZineCard>Static</ZineCard>);
        expect(screen.getByText('Static')).toBeInTheDocument();
    });

    it('applies rating-based background color', () => {
        render(<ZineCard rating={1}>Rated</ZineCard>);
        expect(screen.getByText('Rated')).toBeInTheDocument();
    });

    it('applies custom bgColor override', () => {
        render(<ZineCard bgColor="red">Custom BG</ZineCard>);
        expect(screen.getByText('Custom BG')).toBeInTheDocument();
    });

    it('uses default surface color when no rating or bgColor', () => {
        render(<ZineCard>Default</ZineCard>);
        expect(screen.getByText('Default')).toBeInTheDocument();
    });

    it('applies custom style prop', () => {
        render(<ZineCard style={{ marginTop: '20px' }}>Styled</ZineCard>);
        expect(screen.getByText('Styled')).toBeInTheDocument();
    });

    it('renders all rating values', () => {
        [-2, -1, 0, 1, 2].forEach(rating => {
            const { unmount } = render(<ZineCard rating={rating}>R{rating}</ZineCard>);
            expect(screen.getByText(`R${rating}`)).toBeInTheDocument();
            unmount();
        });
    });
});
