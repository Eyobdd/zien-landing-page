import { describe, it, expect } from 'vitest';
import { render } from '@testing-library/react';
import React from 'react';
import { ZienLogo } from '@/components/ZienLogo';

describe('ZienLogo', () => {
    it('renders an SVG', () => {
        const { container } = render(<ZienLogo />);
        expect(container.querySelector('svg')).toBeInTheDocument();
    });

    it('applies custom size', () => {
        const { container } = render(<ZienLogo size={80} />);
        const svg = container.querySelector('svg');
        expect(svg).toHaveAttribute('width', '80');
        expect(svg).toHaveAttribute('height', '80');
    });

    it('applies custom className', () => {
        const { container } = render(<ZienLogo className="test-class" />);
        const svg = container.querySelector('svg');
        expect(svg).toHaveClass('test-class');
    });

    it('applies custom style', () => {
        const { container } = render(<ZienLogo style={{ color: 'red' }} />);
        const svg = container.querySelector('svg');
        expect(svg).toHaveStyle({ color: 'rgb(255, 0, 0)' });
    });

    it('uses default size of 40', () => {
        const { container } = render(<ZienLogo />);
        const svg = container.querySelector('svg');
        expect(svg).toHaveAttribute('width', '40');
    });
});
