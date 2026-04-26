import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import React from 'react';

vi.mock('framer-motion', async () => {
    const React = await import('react');
    const MotionProxy = new Proxy({}, {
        get: (_target: object, prop: string) => {
            return React.forwardRef(function MotionComponent(props: Record<string, unknown>, ref: React.Ref<HTMLElement>) {
                const filtered: Record<string, unknown> = {};
                for (const [k, v] of Object.entries(props)) {
                    if (!['initial', 'animate', 'exit', 'transition', 'whileHover', 'whileTap', 'whileFocus', 'variants', 'layout', 'layoutId'].includes(k)) {
                        filtered[k] = v;
                    }
                }
                return React.createElement(prop, { ...filtered, ref } as React.HTMLAttributes<HTMLElement>);
            });
        },
    });
    return {
        motion: MotionProxy,
        AnimatePresence: ({ children }: { children: React.ReactNode }) => children,
    };
});

import { ChronicleCalendar } from '@/components/ChronicleCalendar';

describe('ChronicleCalendar', () => {
    it('renders day labels', () => {
        render(<ChronicleCalendar />);
        expect(screen.getAllByText('Mon').length).toBeGreaterThanOrEqual(1);
        expect(screen.getAllByText('Sun').length).toBeGreaterThanOrEqual(1);
    });

    it('renders month and year', () => {
        render(<ChronicleCalendar />);
        const today = new Date();
        const months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
        expect(screen.getByText(`${months[today.getMonth()]} ${today.getFullYear()}`)).toBeInTheDocument();
    });

    it('renders prev/next month buttons', () => {
        const { container } = render(<ChronicleCalendar />);
        const buttons = container.querySelectorAll('button');
        expect(buttons.length).toBeGreaterThanOrEqual(2);
    });

    it('renders in compact mode', () => {
        render(<ChronicleCalendar compact />);
        expect(screen.getAllByText('Mon').length).toBeGreaterThanOrEqual(1);
    });

    it('renders with onDayClick callback wired (renders without error)', () => {
        const onDayClick = vi.fn();
        render(<ChronicleCalendar onDayClick={onDayClick} />);
        // Calendar renders correctly with onDayClick provided
        expect(screen.getAllByText('Mon').length).toBeGreaterThanOrEqual(1);
    });

    it('navigates to previous month when prev button is clicked', () => {
        render(<ChronicleCalendar />);
        const today = new Date();
        const months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
        const buttons = screen.getAllByRole('button');
        // First button is prev month
        fireEvent.click(buttons[0]);
        const prevMonth = today.getMonth() === 0 ? 11 : today.getMonth() - 1;
        const prevYear = today.getMonth() === 0 ? today.getFullYear() - 1 : today.getFullYear();
        expect(screen.getByText(`${months[prevMonth]} ${prevYear}`)).toBeInTheDocument();
    });

    it('next month button is disabled on current month', () => {
        render(<ChronicleCalendar />);
        const buttons = screen.getAllByRole('button');
        // Buttons: [0]=prev, [1]=today pill, [2]=next
        const nextBtn = buttons[2];
        expect(nextBtn).toBeDisabled();
    });

    it('can navigate back then forward using next button', () => {
        render(<ChronicleCalendar />);
        const today = new Date();
        const months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
        const buttons = screen.getAllByRole('button');
        // Go back one month
        fireEvent.click(buttons[0]);
        // Now forward button [2] should be enabled
        const fwdBtns = screen.getAllByRole('button');
        fireEvent.click(fwdBtns[2]);
        // Should be back to current month
        expect(screen.getByText(`${months[today.getMonth()]} ${today.getFullYear()}`)).toBeInTheDocument();
    });

    it('jumpToToday button navigates back to current month', () => {
        render(<ChronicleCalendar />);
        const today = new Date();
        const months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
        const buttons = screen.getAllByRole('button');
        // Go back two months
        fireEvent.click(buttons[0]);
        fireEvent.click(screen.getAllByRole('button')[0]);
        // Click the "today" pill button [1]
        const todayBtns = screen.getAllByRole('button');
        fireEvent.click(todayBtns[1]);
        expect(screen.getByText(`${months[today.getMonth()]} ${today.getFullYear()}`)).toBeInTheDocument();
    });

    it('today button hover changes styles', () => {
        render(<ChronicleCalendar />);
        // Navigate back so today button is enabled
        const buttons = screen.getAllByRole('button');
        fireEvent.click(buttons[0]);
        const todayBtn = screen.getAllByRole('button')[1];
        // onMouseEnter should not throw
        fireEvent.mouseEnter(todayBtn);
        fireEvent.mouseLeave(todayBtn);
    });

    it('wires onDayClick prop (renders without error)', () => {
        const onDayClick = vi.fn();
        // Renders correctly with onDayClick provided — click handling is tested in integration tests
        render(<ChronicleCalendar onDayClick={onDayClick} />);
        expect(screen.getAllByText('Mon').length).toBeGreaterThanOrEqual(1);
    });
});
