import { describe, it, expect, vi, beforeEach } from 'vitest';
import { storage } from '@/lib/data/adapter';

describe('StorageAdapter (localStorage)', () => {
    beforeEach(() => {
        localStorage.clear();
    });

    describe('get', () => {
        it('returns null for missing key', async () => {
            expect(await storage.get('missing')).toBeNull();
        });

        it('returns parsed JSON for existing key', async () => {
            localStorage.setItem('test', JSON.stringify({ a: 1 }));
            expect(await storage.get('test')).toEqual({ a: 1 });
        });

        it('returns null for corrupted JSON', async () => {
            localStorage.setItem('bad', '{not json');
            expect(await storage.get('bad')).toBeNull();
        });

        it('returns parsed string value', async () => {
            localStorage.setItem('str', JSON.stringify('hello'));
            expect(await storage.get('str')).toBe('hello');
        });
    });

    describe('set', () => {
        it('writes JSON to localStorage', async () => {
            await storage.set('key', { b: 2 });
            expect(JSON.parse(localStorage.getItem('key')!)).toEqual({ b: 2 });
        });

        it('writes string value', async () => {
            await storage.set('flag', 'true');
            expect(JSON.parse(localStorage.getItem('flag')!)).toBe('true');
        });

        it('logs error when localStorage throws', async () => {
            const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
            const setItemSpy = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
                throw new Error('QuotaExceeded');
            });
            await storage.set('fail', 'data');
            expect(spy).toHaveBeenCalledWith(
                expect.stringContaining('[storage] Failed to write key "fail"'),
                expect.any(Error)
            );
            setItemSpy.mockRestore();
            spy.mockRestore();
        });
    });

    describe('remove', () => {
        it('removes a key from localStorage', async () => {
            localStorage.setItem('gone', '"value"');
            await storage.remove('gone');
            expect(localStorage.getItem('gone')).toBeNull();
        });
    });

    describe('list', () => {
        it('returns keys matching prefix', async () => {
            localStorage.setItem('zien_todo_2025-01-01', '"a"');
            localStorage.setItem('zien_todo_2025-01-02', '"b"');
            localStorage.setItem('other_key', '"c"');
            const keys = await storage.list('zien_todo_');
            expect(keys).toHaveLength(2);
            expect(keys).toContain('zien_todo_2025-01-01');
            expect(keys).toContain('zien_todo_2025-01-02');
        });

        it('returns empty array when no keys match', async () => {
            const keys = await storage.list('nonexistent_');
            expect(keys).toEqual([]);
        });
    });
});
