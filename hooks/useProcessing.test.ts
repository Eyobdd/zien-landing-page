import { describe, it, expect, vi } from 'vitest';
import { useProcessing } from '@/hooks/useProcessing';

describe('useProcessing', () => {
    it('returns a fetchResults function', () => {
        const { fetchResults } = useProcessing();
        expect(typeof fetchResults).toBe('function');
    });

    it('fetchResults returns transcript and todoItems after delay', async () => {
        vi.useFakeTimers();
        const spy = vi.spyOn(console, 'log').mockImplementation(() => {});
        const { fetchResults } = useProcessing();
        const promise = fetchResults();
        vi.advanceTimersByTime(8000);
        const result = await promise;

        expect(spy).toHaveBeenCalledWith('[PLACEHOLDER] Fetching call results...');
        expect(result.transcript).toHaveLength(5);
        expect(result.transcript[0].question).toBe('What are you grateful for today?');
        expect(result.todoItems).toHaveLength(4);
        expect(result.todoItems[0].text).toBe('Finish the financial model');
        expect(result.todoItems[0].completed).toBe(false);

        spy.mockRestore();
        vi.useRealTimers();
    });
});
