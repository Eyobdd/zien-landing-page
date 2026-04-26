'use client';

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import { useOnboarding } from "@/context/OnboardingContext";
import { useAuth } from "@/context/AuthContext";
import { useCall } from "@/hooks/useCall";
import { Screen } from "@/app/onboarding/components/Screen";
import { S } from "@/lib/styles";
import { easeCustom } from "@/app/onboarding/lib/screenConfig";

// ── Screen 11: The Launch ─────────────────────────────────────────────────────
export function Screen11({ skipAnimation, onAnimationComplete }: { skipAnimation?: boolean; onAnimationComplete?: () => void }) {
    const { phoneNumber, setStep } = useOnboarding();
    const { isAuthenticated, user } = useAuth();
    const router = useRouter();
    const { initiateCall } = useCall();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    // Guard: user must be authenticated with a valid phone number to reach this screen
    useEffect(() => {
        if (!isAuthenticated || !user?.phoneNumber) {
            setStep(9);
        }
    }, [isAuthenticated, user, setStep]);

    const handleStart = async () => {
        setLoading(true);
        setError("");
        try {
            await initiateCall(user?.phoneNumber || phoneNumber);
            try { sessionStorage.setItem('zien_processing_referrer', '/zien'); } catch { /* unavailable */ }
            router.push("/processing");
        } catch {
            setError("Failed to start call. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <Screen kind="start-call" skipAnimation={skipAnimation} onAnimationComplete={onAnimationComplete}>
            <motion.div
                initial={skipAnimation ? false : { opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: skipAnimation ? 0 : 0.2, duration: skipAnimation ? 0 : 1.2, ease: easeCustom }}
                style={{ textAlign: "center", marginBottom: "48px" }}
            >
                <h2 style={{ ...S.serif, fontSize: "clamp(28px, 7vw, 38px)", ...S.cream, fontWeight: 400, margin: 0, lineHeight: 1.25 }}>
                    You&apos;re set.
                </h2>
                <h2 style={{ ...S.serif, fontSize: "clamp(28px, 7vw, 38px)", ...S.cream, fontWeight: 400, margin: 0, lineHeight: 1.25, fontStyle: "italic" }}>
                    Ready?
                </h2>
            </motion.div>

            {error && (
                <p style={{ ...S.mono, fontSize: "9px", color: "var(--color-error)", textAlign: "center", marginBottom: "12px", letterSpacing: "0.05em" }}>
                    {error}
                </p>
            )}

            <motion.div
                initial={skipAnimation ? false : { opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: skipAnimation ? 0 : 1.5, duration: skipAnimation ? 0 : 1.0 }}
                style={{ display: "flex", flexDirection: "column", gap: "12px", alignItems: "center" }}
            >
                <button
                    data-action="start-call"
                    onClick={handleStart}
                    disabled={loading}
                    style={{
                        ...S.serif,
                        fontSize: "clamp(18px, 4.5vw, 22px)",
                        ...S.sage,
                        background: "none",
                        border: "none",
                        cursor: loading ? "not-allowed" : "pointer",
                        opacity: loading ? 0.4 : 1,
                        padding: "12px 0",
                        transition: "opacity 0.2s ease",
                    }}
                >
                    {loading ? "…" : "Start my call →"}
                </button>
                <button
                    onClick={() => alert("Scheduling coming soon.")}
                    style={{
                        ...S.mono,
                        fontSize: "10px",
                        color: "var(--color-text-muted)",
                        background: "none",
                        border: "none",
                        cursor: "pointer",
                        letterSpacing: "0.05em",
                        padding: "8px 0",
                    }}
                >
                    Schedule instead
                </button>
            </motion.div>
        </Screen>
    );
}
