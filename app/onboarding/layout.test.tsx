import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import React from 'react';
import OnboardingLayout from '@/app/onboarding/layout';

describe('OnboardingLayout', () => {
    it('renders children', () => {
        render(<OnboardingLayout><span>Child content</span></OnboardingLayout>);
        expect(screen.getByText('Child content')).toBeInTheDocument();
    });
});
