import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import React from 'react';
import { StandardCard } from '@/components/ui/StandardCard';

describe('StandardCard', () => {
    it('renders title', () => {
        render(<StandardCard title="Test Title" />);
        expect(screen.getByText('Test Title')).toBeInTheDocument();
    });

    it('renders description when provided', () => {
        render(<StandardCard title="Title" description="Some description" />);
        expect(screen.getByText('Some description')).toBeInTheDocument();
    });

    it('renders children', () => {
        render(<StandardCard title="Title"><span>Child content</span></StandardCard>);
        expect(screen.getByText('Child content')).toBeInTheDocument();
    });

    it('renders action button when actionLabel and onAction provided', () => {
        const onAction = vi.fn();
        render(<StandardCard title="Title" actionLabel="Click me" onAction={onAction} />);
        fireEvent.click(screen.getByText('Click me'));
        expect(onAction).toHaveBeenCalledTimes(1);
    });

    it('does not render action button without onAction', () => {
        render(<StandardCard title="Title" actionLabel="Click me" />);
        expect(screen.queryByText('Click me')).toBeNull();
    });
});
