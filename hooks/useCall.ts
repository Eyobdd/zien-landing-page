export function useCall() {
    const initiateCall = async (phoneNumber: string): Promise<void> => {
        // [PLACEHOLDER] Wire to Vapi / Bland / voice AI provider
        console.log('[PLACEHOLDER] Initiating call to:', phoneNumber);
    };

    return { initiateCall };
}
