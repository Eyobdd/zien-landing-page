import * as yup from 'yup';

// Strip all non-digit characters for validation
function digitsOnly(value: string): string {
    return value.replace(/\D/g, '');
}

export const phoneSchema = yup.object({
    phone: yup
        .string()
        .required('Phone number is required.')
        .test(
            'us-phone',
            'Please enter a valid 10-digit US phone number.',
            (value) => {
                if (!value) return false;
                const digits = digitsOnly(value);
                // Accept 10 digits, or 11 starting with 1 (country code)
                return digits.length === 10 || (digits.length === 11 && digits.startsWith('1'));
            }
        ),
});

export async function validatePhone(phone: string): Promise<string | null> {
    try {
        await phoneSchema.validate({ phone });
        return null;
    } catch (err) {
        if (err instanceof yup.ValidationError) {
            return err.message;
        }
        return 'Invalid phone number.';
    }
}
