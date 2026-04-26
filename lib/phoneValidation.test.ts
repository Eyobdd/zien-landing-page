import { describe, it, expect } from 'vitest';
import { validatePhone } from '@/lib/phoneValidation';

describe('validatePhone', () => {
    it('accepts a valid 10-digit US number', async () => {
        expect(await validatePhone('2125551234')).toBeNull();
    });

    it('accepts a formatted 10-digit number', async () => {
        expect(await validatePhone('(212) 555-1234')).toBeNull();
    });

    it('accepts 11 digits starting with 1', async () => {
        expect(await validatePhone('12125551234')).toBeNull();
    });

    it('rejects empty string', async () => {
        const err = await validatePhone('');
        expect(err).toBe('Phone number is required.');
    });

    it('rejects too few digits', async () => {
        const err = await validatePhone('212555');
        expect(err).toBe('Please enter a valid 10-digit US phone number.');
    });

    it('rejects too many digits', async () => {
        const err = await validatePhone('212555123456');
        expect(err).toBe('Please enter a valid 10-digit US phone number.');
    });

    it('rejects 11 digits not starting with 1', async () => {
        const err = await validatePhone('22125551234');
        expect(err).toBe('Please enter a valid 10-digit US phone number.');
    });
});
