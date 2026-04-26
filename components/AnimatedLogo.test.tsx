import { describe, it, expect } from 'vitest';
import { render } from '@testing-library/react';
import React from 'react';
import { AnimatedLogo } from '@/components/AnimatedLogo';

describe('AnimatedLogo', () => {
    it('renders an SVG', () => {
        const { container } = render(<AnimatedLogo />);
        expect(container.querySelector('svg')).toBeInTheDocument();
    });

    it('applies custom size', () => {
        const { container } = render(<AnimatedLogo size={120} />);
        const svg = container.querySelector('svg');
        expect(svg).toHaveAttribute('width', '120');
        expect(svg).toHaveAttribute('height', '120');
    });

    it('uses default size of 96', () => {
        const { container } = render(<AnimatedLogo />);
        const svg = container.querySelector('svg');
        expect(svg).toHaveAttribute('width', '96');
    });

    it('renders eye group elements', () => {
        const { container } = render(<AnimatedLogo />);
        const circles = container.querySelectorAll('circle');
        expect(circles.length).toBeGreaterThanOrEqual(2);
    });
});
