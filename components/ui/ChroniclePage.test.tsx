import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import React from 'react';
import { ChroniclePage } from '@/components/ui/ChroniclePage';

describe('ChroniclePage', () => {
    it('renders without crashing', () => {
        const { container } = render(<ChroniclePage hasEntry={false} />);
        expect(container.firstChild).toBeTruthy();
    });

    it('renders with hasEntry true and shows rating arrow', () => {
        const { container } = render(<ChroniclePage hasEntry={true} rating={2} />);
        expect(container.querySelector('svg')).toBeTruthy();
    });

    it('renders with hasEntry false and dashed border', () => {
        const { container } = render(<ChroniclePage hasEntry={false} />);
        const div = container.firstChild as HTMLElement;
        expect(div.style.border).toContain('dashed');
    });

    it('renders with hasEntry true and solid border', () => {
        const { container } = render(<ChroniclePage hasEntry={true} rating={1} />);
        const div = container.firstChild as HTMLElement;
        expect(div.style.border).toContain('solid');
    });

    it('calls onClick when hasEntry and clicked', () => {
        const onClick = vi.fn();
        const { container } = render(<ChroniclePage hasEntry={true} rating={0} onClick={onClick} />);
        fireEvent.click(container.firstChild as HTMLElement);
        expect(onClick).toHaveBeenCalledTimes(1);
    });

    it('does not call onClick when hasEntry is false', () => {
        const onClick = vi.fn();
        const { container } = render(<ChroniclePage hasEntry={false} onClick={onClick} />);
        fireEvent.click(container.firstChild as HTMLElement);
        expect(onClick).not.toHaveBeenCalled();
    });

    it('renders in sm size', () => {
        const { container } = render(<ChroniclePage hasEntry={true} rating={-1} size="sm" />);
        expect(container.firstChild).toBeTruthy();
    });

    it('renders in fluid mode', () => {
        const { container } = render(<ChroniclePage hasEntry={true} rating={-2} fluid />);
        const div = container.firstChild as HTMLElement;
        expect(div.style.width).toBe('100%');
    });

    it('renders each rating level', () => {
        const ratings = [-2, -1, 0, 1, 2] as const;
        for (const r of ratings) {
            const { container } = render(<ChroniclePage hasEntry={true} rating={r} />);
            expect(container.querySelector('svg')).toBeTruthy();
        }
    });
});
