import { describe, it, expect, vi, beforeEach } from 'vitest';
import { getTodos, setTodos, updateTodo } from '@/lib/data/reflections';
import { storage } from '@/lib/data/adapter';

vi.mock('@/lib/data/adapter', () => ({
    storage: {
        get: vi.fn(),
        set: vi.fn(),
        remove: vi.fn(),
        list: vi.fn(),
    },
}));

const mockStorage = storage as unknown as {
    get: ReturnType<typeof vi.fn>;
    set: ReturnType<typeof vi.fn>;
};

describe('reflections data layer', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    describe('getTodos', () => {
        it('returns empty array when no data exists', async () => {
            mockStorage.get.mockResolvedValue(null);
            expect(await getTodos('2025-03-01')).toEqual([]);
        });

        it('returns stored todos', async () => {
            const todos = [{ id: '1', text: 'Task', completed: false }];
            mockStorage.get.mockResolvedValue(todos);
            expect(await getTodos('2025-03-01')).toEqual(todos);
        });
    });

    describe('setTodos', () => {
        it('writes todos array for the date key', async () => {
            mockStorage.set.mockResolvedValue(undefined);
            const todos = [{ id: '1', text: 'Task', completed: false }];
            await setTodos('2025-03-01', todos);
            expect(mockStorage.set).toHaveBeenCalledWith('zien_today_todos_2025-03-01', todos);
        });
    });

    describe('updateTodo', () => {
        it('updates a todo by ID and writes back', async () => {
            const existing = [
                { id: '1', text: 'Task 1', completed: false },
                { id: '2', text: 'Task 2', completed: false },
            ];
            mockStorage.get.mockResolvedValue(existing);
            mockStorage.set.mockResolvedValue(undefined);

            const result = await updateTodo('2025-03-01', '1', { completed: true });
            expect(result).toEqual({ id: '1', text: 'Task 1', completed: true });
            expect(mockStorage.set).toHaveBeenCalledWith('zien_today_todos_2025-03-01', [
                { id: '1', text: 'Task 1', completed: true },
                { id: '2', text: 'Task 2', completed: false },
            ]);
        });

        it('returns null when todo ID is not found', async () => {
            mockStorage.get.mockResolvedValue([{ id: '1', text: 'Task', completed: false }]);
            const result = await updateTodo('2025-03-01', 'nonexistent', { completed: true });
            expect(result).toBeNull();
            expect(mockStorage.set).not.toHaveBeenCalled();
        });

        it('returns null when no todos exist for the date', async () => {
            mockStorage.get.mockResolvedValue(null);
            const result = await updateTodo('2025-03-01', '1', { completed: true });
            expect(result).toBeNull();
        });

        it('can update text field', async () => {
            const existing = [{ id: '1', text: 'Old', completed: false }];
            mockStorage.get.mockResolvedValue(existing);
            mockStorage.set.mockResolvedValue(undefined);

            const result = await updateTodo('2025-03-01', '1', { text: 'New' });
            expect(result).toEqual({ id: '1', text: 'New', completed: false });
        });
    });
});
