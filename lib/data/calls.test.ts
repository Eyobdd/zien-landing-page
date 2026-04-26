import { describe, it, expect, vi, beforeEach } from 'vitest';
import { getCallStatus, markCallComplete } from '@/lib/data/calls';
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

describe('calls data layer', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    describe('getCallStatus', () => {
        it('returns completed=false when no data exists', async () => {
            mockStorage.get.mockResolvedValue(null);
            const status = await getCallStatus('2025-03-01');
            expect(status).toEqual({ date: '2025-03-01', completed: false });
        });

        it('returns completed=true when stored value is "true"', async () => {
            mockStorage.get.mockResolvedValue('true');
            const status = await getCallStatus('2025-03-01');
            expect(status).toEqual({ date: '2025-03-01', completed: true });
        });

        it('returns completed=false for unexpected values', async () => {
            mockStorage.get.mockResolvedValue('false');
            const status = await getCallStatus('2025-03-01');
            expect(status).toEqual({ date: '2025-03-01', completed: false });
        });
    });

    describe('markCallComplete', () => {
        it('writes "true" for the date key', async () => {
            mockStorage.set.mockResolvedValue(undefined);
            await markCallComplete('2025-03-01');
            expect(mockStorage.set).toHaveBeenCalledWith('zien_called_today_2025-03-01', 'true');
        });
    });
});
