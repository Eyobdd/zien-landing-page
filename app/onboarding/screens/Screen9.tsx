'use client';

import { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { TypewriterText, TypewriterTextHandle } from "@/components/ui/TypewriterText";
import { PhoneInput } from "@/components/ui/PhoneInput";
import { Button } from "@/components/ui/Button";
import { Screen } from "@/app/onboarding/components/Screen";
import { useOnboarding } from "@/context/OnboardingContext";
import { usePhoneVerification } from "@/hooks/usePhoneVerification";
import { validatePhone } from "@/lib/phoneValidation";
import { doesUserExist } from "@/lib/data/auth";
import { S } from "@/lib/styles";

// ── Screen 9: The Phone Number ────────────────────────────────────────────────
export function Screen9({ onNext, skipAnimation, registerRefs, onAnimationComplete }: { onNext: () => void; skipAnimation?: boolean; registerRefs?: (refs: React.RefObject<TypewriterTextHandle | null>[]) => void; onAnimationComplete?: () => void }) {
    const router = useRouter();
    const { phoneNumber, setPhoneNumber } = useOnboarding();
    const [value, setValue] = useState(phoneNumber);
    const [loading, setLoading] = useState(false);
    const [checking, setChecking] = useState(false);
    const [error, setError] = useState("");
    const [view, setView] = useState<"form" | "redirect">("form");
    const hasSeenRedirect = useRef(false);
    const { sendCode } = usePhoneVerification();
    const ref1 = useRef<TypewriterTextHandle>(null);

    useEffect(() => { registerRefs?.([ref1]); }, [registerRefs]);
    useEffect(() => { if (skipAnimation) { ref1.current?.skip(); } }, [skipAnimation]);

    const digitsOnly = value.replace(/\D/g, '');
    const isValidLength = digitsOnly.length === 10 || (digitsOnly.length === 11 && digitsOnly.startsWith('1'));

    const handleSend = async () => {
        if (!isValidLength) return;
        setError("");

        const validationError = await validatePhone(value.trim());
        if (validationError) {
            setError(validationError);
            return;
        }

        setChecking(true);
        try {
            const exists = await doesUserExist(value.trim());
            if (exists) {
                setChecking(false);
                setView("redirect");
                return;
            }
        } finally {
            setChecking(false);
        }

        setLoading(true);
        try {
            setPhoneNumber(value.trim());
            await sendCode(value.trim());
            onNext();
        } catch {
            setError("Failed to send code. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    const [redirectPhase, setRedirectPhase] = useState<"beat1" | "beat2" | "buttons">("beat1");

    const handleTryDifferentNumber = () => {
        setValue("");
        setRedirectPhase("beat1");
        setView("form");
    };

    // Track first-time vs repeat redirect viewing
    const skipRedirectAnim = hasSeenRedirect.current;
    if (view === "redirect" && !hasSeenRedirect.current) {
        hasSeenRedirect.current = true;
    }

    return (
        <AnimatePresence mode="wait">
            {view === "form" ? (
                <motion.div
                    key="screen9-form"
                    initial={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.3 }}
                >
                    <Screen 
                        kind="form" 
                        skipAnimation={skipAnimation} 
                        onAnimationComplete={onAnimationComplete}
                        renderSubmitButton={() => (
                            <Button variant="text" size="sm" onClick={handleSend} disabled={!isValidLength || loading || checking} data-action="form-submit">
                                {checking ? "Checking…" : loading ? "Sending…" : "Send code →"}
                            </Button>
                        )}
                    >
                        <TypewriterText
                            ref={ref1}
                            text="Where should we call you for your first check-in?"
                            speed={skipAnimation ? 0 : 55}
                            delay={skipAnimation ? 0 : 200}
                            style={{ ...S.serif, fontSize: "clamp(20px, 5vw, 26px)", ...S.cream, fontWeight: 400, marginBottom: "12px", lineHeight: 1.4, display: "block" }}
                        />
                        <motion.p
                            key={`phone-subtitle-${skipAnimation ? "skip" : "play"}`}
                            initial={skipAnimation ? false : { opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ delay: skipAnimation ? 0 : 3.5, duration: skipAnimation ? 0 : 1.0 }}
                            style={{ ...S.serif, fontSize: "14px", ...S.secondary, marginBottom: "32px", lineHeight: 1.55 }}
                        >
                            We&apos;ll only call when you&apos;re ready.
                        </motion.p>
                        <motion.div
                            key={`phone-input-${skipAnimation ? "skip" : "play"}`}
                            initial={skipAnimation ? false : { opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ delay: skipAnimation ? 0 : 4.5, duration: skipAnimation ? 0 : 1.0 }}
                            style={{ marginBottom: "32px" }}
                        >
                            <p style={{ ...S.mono, fontSize: "11px", ...S.secondary, letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: "8px" }}>
                                Phone number
                            </p>
                            <PhoneInput value={value} onChange={setValue} autoFocus />
                        </motion.div>
                        {error && (
                            <p style={{ ...S.mono, fontSize: "9px", color: "var(--color-error)", marginBottom: "12px", letterSpacing: "0.05em" }}>
                                {error}
                            </p>
                        )}
                    </Screen>
                </motion.div>
            ) : (
                <motion.div
                    key="screen9-redirect"
                    initial={{ opacity: 1 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.3 }}
                >
                    <div style={{ marginBottom: "16px" }}>
                        {skipRedirectAnim ? (
                            <span style={{ ...S.serif, fontSize: "clamp(20px, 5vw, 26px)", ...S.cream, fontWeight: 400, lineHeight: 1.55, display: "block" }}>
                                We know that number.
                            </span>
                        ) : (
                            <TypewriterText
                                text="We know that number."
                                speed={55}
                                delay={200}
                                style={{ ...S.serif, fontSize: "clamp(20px, 5vw, 26px)", ...S.cream, fontWeight: 400, lineHeight: 1.55, display: "block" }}
                                onComplete={() => setRedirectPhase("beat2")}
                            />
                        )}
                    </div>
                    {(skipRedirectAnim || redirectPhase === "beat2" || redirectPhase === "buttons") && (
                        <div style={{ marginBottom: "40px" }}>
                            {skipRedirectAnim ? (
                                <span style={{ ...S.serif, fontSize: "clamp(20px, 5vw, 26px)", ...S.secondary, lineHeight: 1.55, display: "block" }}>
                                    Welcome back.
                                </span>
                            ) : (
                                <TypewriterText
                                    text="Welcome back."
                                    speed={55}
                                    delay={200}
                                    style={{ ...S.serif, fontSize: "clamp(20px, 5vw, 26px)", ...S.secondary, lineHeight: 1.55, display: "block" }}
                                    onComplete={() => setRedirectPhase("buttons")}
                                />
                            )}
                        </div>
                    )}
                    {(skipRedirectAnim || redirectPhase === "buttons") && (
                        <motion.div
                            initial={skipRedirectAnim ? false : { opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ duration: skipRedirectAnim ? 0 : 0.6 }}
                            style={{ display: "flex", flexDirection: "column", gap: "12px" }}
                        >
                            <Button variant="ghost" size="md" fullWidth onClick={handleTryDifferentNumber}>
                                Try a different number
                            </Button>
                            <Button variant="primary" size="md" fullWidth onClick={() => router.push("/signin")}>
                                Sign in →
                            </Button>
                        </motion.div>
                    )}
                </motion.div>
            )}
        </AnimatePresence>
    );
}
