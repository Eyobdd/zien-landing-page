import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import React from 'react';
import { Toast } from '@/components/ui/Toast';

describe('Toast', () => {
    it('renders message when visible', () => {
        render(<Toast message="Link copied" visible={true} />);
        expect(screen.getByText('Link copied')).toBeInTheDocument();
    });

    it('does not render message when not visible', () => {
        render(<Toast message="Link copied" visible={false} />);
        expect(screen.queryByText('Link copied')).not.toBeInTheDocument();
    });
});
