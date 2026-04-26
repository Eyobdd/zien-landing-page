import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
import React from 'react';
import { TodoDrawerProvider, useTodoDrawer } from '@/context/TodoDrawerContext';
import type { TodoItem } from '@/components/ui/TodoEditDrawer';

const sampleItems: TodoItem[] = [
    { id: '1', text: 'Task one', completed: false },
];

function OpenDrawerButton({ items = sampleItems, onSave = vi.fn() } = {}) {
    const { openTodoDrawer } = useTodoDrawer();
    return (
        <button onClick={() => openTodoDrawer({ items, onSave })}>
            Open Drawer
        </button>
    );
}

describe('TodoDrawerContext', () => {
    it('throws when useTodoDrawer is used outside provider', () => {
        const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
        expect(() => render(<OpenDrawerButton />)).toThrow('useTodoDrawer must be used within a TodoDrawerProvider');
        spy.mockRestore();
    });

    it('provides openTodoDrawer function to children', () => {
        render(
            <TodoDrawerProvider>
                <OpenDrawerButton />
            </TodoDrawerProvider>,
        );
        expect(screen.getByText('Open Drawer')).toBeInTheDocument();
    });

    it('opens the drawer when openTodoDrawer is called', async () => {
        render(
            <TodoDrawerProvider>
                <OpenDrawerButton />
            </TodoDrawerProvider>,
        );
        await act(async () => {
            fireEvent.click(screen.getByText('Open Drawer'));
        });
        expect(screen.getByText('to-do list')).toBeInTheDocument();
    });

    it('closes drawer when cancel is clicked', async () => {
        render(
            <TodoDrawerProvider>
                <OpenDrawerButton />
            </TodoDrawerProvider>,
        );
        await act(async () => {
            fireEvent.click(screen.getByText('Open Drawer'));
        });
        expect(screen.getByText('to-do list')).toBeInTheDocument();
        fireEvent.click(screen.getByText('cancel'));
        expect(screen.queryByText('to-do list')).toBeNull();
    });

    it('calls onSave callback when save is clicked', async () => {
        const onSave = vi.fn();
        render(
            <TodoDrawerProvider>
                <OpenDrawerButton onSave={onSave} />
            </TodoDrawerProvider>,
        );
        await act(async () => {
            fireEvent.click(screen.getByText('Open Drawer'));
        });
        fireEvent.click(screen.getByText('save'));
        expect(onSave).toHaveBeenCalledWith(sampleItems);
    });
});
