import { describe, it, expect, vi } from 'vitest';
import { useCall } from '@/hooks/useCall';

describe('useCall', () => {
    it('returns an initiateCall function', () => {
        const { initiateCall } = useCall();
        expect(typeof initiateCall).toBe('function');
    });

    it('initiateCall logs placeholder and resolves', async () => {
        const spy = vi.spyOn(console, 'log').mockImplementation(() => {});
        const { initiateCall } = useCall();
        await initiateCall('+15551234567');
        expect(spy).toHaveBeenCalledWith('[PLACEHOLDER] Initiating call to:', '+15551234567');
        spy.mockRestore();
    });
});
