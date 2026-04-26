import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
import React from 'react';
import { TodoEditDrawer, TodoItem } from '@/components/ui/TodoEditDrawer';

const sampleItems: TodoItem[] = [
    { id: '1', text: 'Buy groceries', completed: false },
    { id: '2', text: 'Call dentist', completed: true },
];

describe('TodoEditDrawer', () => {
    it('renders nothing when closed', () => {
        render(<TodoEditDrawer isOpen={false} items={sampleItems} onSave={vi.fn()} onClose={vi.fn()} />);
        expect(screen.queryByText('to-do list')).toBeNull();
    });

    it('renders drawer when open', () => {
        render(<TodoEditDrawer isOpen={true} items={sampleItems} onSave={vi.fn()} onClose={vi.fn()} />);
        expect(screen.getByText('to-do list')).toBeInTheDocument();
    });

    it('shows all items as inputs', () => {
        render(<TodoEditDrawer isOpen={true} items={sampleItems} onSave={vi.fn()} onClose={vi.fn()} />);
        const inputs = screen.getAllByRole('textbox');
        expect(inputs.length).toBeGreaterThanOrEqual(2);
        expect((inputs[0] as HTMLInputElement).value).toBe('Buy groceries');
        expect((inputs[1] as HTMLInputElement).value).toBe('Call dentist');
    });

    it('calls onClose when cancel button is clicked', () => {
        const onClose = vi.fn();
        render(<TodoEditDrawer isOpen={true} items={sampleItems} onSave={vi.fn()} onClose={onClose} />);
        fireEvent.click(screen.getByText('cancel'));
        expect(onClose).toHaveBeenCalledOnce();
    });

    it('calls onSave with current draft and onClose when save is clicked', () => {
        const onSave = vi.fn();
        const onClose = vi.fn();
        render(<TodoEditDrawer isOpen={true} items={sampleItems} onSave={onSave} onClose={onClose} />);
        fireEvent.click(screen.getByText('save'));
        expect(onSave).toHaveBeenCalledWith(sampleItems);
        expect(onClose).toHaveBeenCalledOnce();
    });

    it('updates item text when typing', () => {
        const onSave = vi.fn();
        const onClose = vi.fn();
        render(<TodoEditDrawer isOpen={true} items={sampleItems} onSave={onSave} onClose={onClose} />);
        const inputs = screen.getAllByRole('textbox');
        fireEvent.change(inputs[0], { target: { value: 'Updated task' } });
        fireEvent.click(screen.getByText('save'));
        expect(onSave).toHaveBeenCalledWith(expect.arrayContaining([
            expect.objectContaining({ id: '1', text: 'Updated task' }),
        ]));
    });

    it('removes an item when the trash button is clicked', () => {
        const onSave = vi.fn();
        const onClose = vi.fn();
        render(<TodoEditDrawer isOpen={true} items={sampleItems} onSave={onSave} onClose={onClose} />);
        const removeButtons = screen.getAllByLabelText('Remove task');
        fireEvent.click(removeButtons[0]);
        fireEvent.click(screen.getByText('save'));
        const savedItems = onSave.mock.calls[0][0] as TodoItem[];
        expect(savedItems.find(i => i.id === '1')).toBeUndefined();
        expect(savedItems.find(i => i.id === '2')).toBeDefined();
    });

    it('adds a new empty item when "add task" is clicked', () => {
        const onSave = vi.fn();
        render(<TodoEditDrawer isOpen={true} items={sampleItems} onSave={onSave} onClose={vi.fn()} />);
        const inputsBefore = screen.getAllByRole('textbox').length;
        fireEvent.click(screen.getByText(/add task/));
        const inputsAfter = screen.getAllByRole('textbox').length;
        expect(inputsAfter).toBe(inputsBefore + 1);
    });

    it('resets draft when isOpen changes from false to true', async () => {
        const { rerender } = render(
            <TodoEditDrawer isOpen={false} items={sampleItems} onSave={vi.fn()} onClose={vi.fn()} />,
        );
        await act(async () => {
            rerender(<TodoEditDrawer isOpen={true} items={sampleItems} onSave={vi.fn()} onClose={vi.fn()} />);
        });
        const inputs = screen.getAllByRole('textbox');
        expect((inputs[0] as HTMLInputElement).value).toBe('Buy groceries');
    });
});
