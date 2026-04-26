'use client';

import { useEffect } from "react";
import { motion } from "framer-motion";
import { Screen } from "@/app/onboarding/components/Screen";
import { PinVerifyForm } from "@/components/forms/PinVerifyForm";
import { useOnboarding } from "@/context/OnboardingContext";
import { useAuth } from "@/context/AuthContext";
import { registerUser } from "@/lib/data/auth";
import { S } from "@/lib/styles";

// ── Screen 10: The Verification ───────────────────────────────────────────────
export function Screen10({ onNext, skipAnimation, onAnimationComplete }: { onNext: () => void; skipAnimation?: boolean; onAnimationComplete?: () => void }) {
    const { name, pronunciation, phoneNumber, setPhoneVerified, setStep } = useOnboarding();
    const { signIn } = useAuth();

    // Guard: user must have completed name and pronunciation screens
    // If they somehow reached Screen10 without providing these, redirect back
    useEffect(() => {
        if (!name || !pronunciation) {
            setStep(5); // Redirect to name screen
        }
    }, [name, pronunciation, setStep]);

    const handleSuccess = async () => {
        // Double-check: do not register incomplete user data
        if (!name || !pronunciation || !phoneNumber) {
            console.error('[Screen10] Cannot register user with incomplete data', { name, pronunciation, phoneNumber });
            setStep(5); // Redirect to name screen
            return;
        }

        setPhoneVerified(true);
        const user = { name, pronunciation, phoneNumber };
        await registerUser(user);
        signIn(user);
        onNext();
    };

    return (
        <Screen 
            kind="form" 
            skipAnimation={skipAnimation}
            onAnimationComplete={onAnimationComplete}
        >
            <motion.h2
                key={`verify-title-${skipAnimation ? "skip" : "play"}`}
                initial={skipAnimation ? false : { opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: skipAnimation ? 0 : 0.1, duration: skipAnimation ? 0 : 0.8 }}
                style={{ ...S.serif, fontSize: "clamp(20px, 5vw, 26px)", ...S.cream, fontWeight: 400, marginBottom: "40px", lineHeight: 1.4 }}
            >
                Enter the code we texted you.
            </motion.h2>
            <PinVerifyForm
                phone={phoneNumber || ""}
                onSuccess={handleSuccess}
                skipAnimation={skipAnimation}
            />
        </Screen>
    );
}
