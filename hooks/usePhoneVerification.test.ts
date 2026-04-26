import { describe, it, expect, vi } from 'vitest';
import { usePhoneVerification } from '@/hooks/usePhoneVerification';

describe('usePhoneVerification', () => {
    it('returns sendCode and verifyCode functions', () => {
        const { sendCode, verifyCode } = usePhoneVerification();
        expect(typeof sendCode).toBe('function');
        expect(typeof verifyCode).toBe('function');
    });

    it('sendCode logs placeholder and resolves with success', async () => {
        vi.useFakeTimers();
        const spy = vi.spyOn(console, 'log').mockImplementation(() => {});
        const { sendCode } = usePhoneVerification();
        const promise = sendCode('+15551234567');
        vi.advanceTimersByTime(1500);
        const result = await promise;
        expect(spy).toHaveBeenCalledWith('[PLACEHOLDER] Sending verification code to:', '+15551234567');
        expect(result).toEqual({ success: true });
        spy.mockRestore();
        vi.useRealTimers();
    });

    it('verifyCode resolves with success when code does not start with 1', async () => {
        vi.useFakeTimers();
        const spy = vi.spyOn(console, 'log').mockImplementation(() => {});
        const { verifyCode } = usePhoneVerification();
        const promise = verifyCode('234567');
        vi.advanceTimersByTime(1000);
        const result = await promise;
        expect(spy).toHaveBeenCalledWith('[PLACEHOLDER] Verifying code:', '234567');
        expect(result).toEqual({ success: true });
        spy.mockRestore();
        vi.useRealTimers();
    });

    it('verifyCode resolves with failure when code starts with 1', async () => {
        vi.useFakeTimers();
        const spy = vi.spyOn(console, 'log').mockImplementation(() => {});
        const { verifyCode } = usePhoneVerification();
        const promise = verifyCode('123456');
        vi.advanceTimersByTime(1000);
        const result = await promise;
        expect(spy).toHaveBeenCalledWith('[PLACEHOLDER] Verifying code:', '123456');
        expect(result).toEqual({ success: false });
        spy.mockRestore();
        vi.useRealTimers();
    });
});
