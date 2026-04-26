import { describe, it, expect, beforeEach } from 'vitest';
import { registerUser, doesUserExist, signIn, signOut, getSession } from '@/lib/data/auth';

// Integration test: what happens when registerUser receives EMPTY name/pronunciation?
describe('auth integration - incomplete user data', () => {
    beforeEach(() => {
        localStorage.clear();
    });

    it('registerUser with empty name and pronunciation still stores the user', async () => {
        // This simulates what happens if Screen10 is reached without going through Screen5/6
        const incompleteUser = { name: '', pronunciation: '', phoneNumber: '+1111111111' };
        await registerUser(incompleteUser);
        
        const raw = localStorage.getItem('zien_users');
        expect(raw).not.toBeNull();
        const users = JSON.parse(raw!);
        expect(users).toHaveLength(1);
        expect(users[0]).toEqual(incompleteUser);
    });

    it('doesUserExist returns true even for users with empty name', async () => {
        const incompleteUser = { name: '', pronunciation: '', phoneNumber: '+1111111111' };
        await registerUser(incompleteUser);
        
        const exists = await doesUserExist('+1111111111');
        expect(exists).toBe(true);
    });

    it('signIn with empty name/pronunciation does NOT populate from users table if stored user also has empty fields', async () => {
        // Register with empty fields
        await registerUser({ name: '', pronunciation: '', phoneNumber: '+1111111111' });
        
        // Sign in with empty fields
        await signIn({ name: '', pronunciation: '', phoneNumber: '+1111111111' });
        
        const session = await getSession();
        expect(session.isAuthenticated).toBe(true);
        expect(session.user?.name).toBe(''); // Still empty!
        expect(session.user?.pronunciation).toBe(''); // Still empty!
    });

    it('REAL BUG: returning user signs in but gets empty name from incomplete registration', async () => {
        // Simulate incomplete onboarding: user somehow registered with empty name
        await registerUser({ name: '', pronunciation: '', phoneNumber: '+1111111111' });
        await signIn({ name: '', pronunciation: '', phoneNumber: '+1111111111' });
        await signOut();
        
        // User tries to sign in again - should get their data from users table
        // But the users table has empty strings!
        await signIn({ name: '', pronunciation: '', phoneNumber: '+1111111111' });
        const session = await getSession();
        
        // This is the bug: session has empty name/pronunciation
        expect(session.user?.name).toBe(''); // BUG: should have real name
        expect(session.user?.pronunciation).toBe(''); // BUG: should have real pronunciation
    });
});
