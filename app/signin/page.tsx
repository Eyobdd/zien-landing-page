'use client';

import { useState, useEffect, useRef, useCallback } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { ZienLogo } from "@/components/ZienLogo";
import { PhoneForm } from "@/components/forms/PhoneForm";
import { PinVerifyForm } from "@/components/forms/PinVerifyForm";
import { TypewriterText } from "@/components/ui/TypewriterText";
import { Button } from "@/components/ui/Button";
import { AuthGuard } from "@/components/AuthGuard";
import { useAuth } from "@/context/AuthContext";
import { doesUserExist } from "@/lib/data/auth";
import { S } from "@/lib/styles";

type SignInStep = "phone" | "verify" | "redirect";

export default function SignInPage() {
    const router = useRouter();
    const { signIn } = useAuth();
    const [mounted, setMounted] = useState(false);
    const [step, setStep] = useState<SignInStep>("phone");
    const [phone, setPhone] = useState("");
    const hasSeenRedirect = useRef(false);

    useEffect(() => setMounted(true), []);

    const handleBeforeSubmit = useCallback(async (phoneNumber: string): Promise<boolean> => {
        const exists = await doesUserExist(phoneNumber);
        if (!exists) {
            setPhone(phoneNumber);
            setStep("redirect");
            return false;
        }
        return true;
    }, []);

    const handlePhoneSubmit = (phoneNumber: string) => {
        setPhone(phoneNumber);
        setStep("verify");
    };

    const handleVerifySuccess = async () => {
        await signIn({ name: '', pronunciation: '', phoneNumber: phone });
        router.replace("/home");
    };

    const handleTryDifferentNumber = () => {
        setPhone("");
        setRedirectPhase("beat1");
        setStep("phone");
    };

    // Phase-based sequencing for redirect typewriter animation
    const [redirectPhase, setRedirectPhase] = useState<"beat1" | "beat2" | "buttons">("beat1");

    // Track first-time vs repeat redirect viewing
    const skipRedirectAnimation = hasSeenRedirect.current;
    if (step === "redirect" && !hasSeenRedirect.current) {
        hasSeenRedirect.current = true;
    }

    if (!mounted) {
        return <div style={{ minHeight: "100vh", backgroundColor: "var(--color-bg)" }} />;
    }

    return (
        <AuthGuard publicOnly>
        <div style={{
            minHeight: "100dvh",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: "var(--color-bg)",
            overflowY: "auto",
            WebkitOverflowScrolling: "touch",
        }}>
            <div style={{
                width: "100%",
                maxWidth: "480px",
                padding: "0 24px",
                minHeight: "100dvh",
                display: "flex",
                flexDirection: "column",
                justifyContent: "center",
            }}>
                <div style={{ position: "relative", flex: 1, display: "flex", alignItems: "center", justifyContent: "center", width: "100%", padding: "24px 0" }}>
                    {/* Back button */}
                    <motion.button
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ duration: 0.5 }}
                        onClick={() => {
                            if (step === "verify") {
                                setStep("phone");
                            } else {
                                router.push("/");
                            }
                        }}
                        style={{
                            position: "absolute",
                            bottom: "max(env(safe-area-inset-bottom, 24px), 24px)",
                            left: "0",
                            ...S.mono,
                            fontSize: "11px",
                            color: "var(--color-text-secondary)",
                            letterSpacing: "0.1em",
                            textTransform: "uppercase",
                            background: "none",
                            border: "none",
                            cursor: "pointer",
                            zIndex: 50,
                            padding: "12px 8px",
                            minWidth: "44px",
                            minHeight: "44px",
                            display: "flex",
                            alignItems: "center",
                        }}
                    >
                        ← Back
                    </motion.button>

                    <AnimatePresence mode="wait">
                        {step === "phone" ? (
                            <motion.div
                                key="phone-step"
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -10 }}
                                transition={{ duration: 0.4 }}
                                style={{ width: "100%" }}
                            >
                                {/* Header */}
                                <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "40px" }}>
                                    <ZienLogo size={28} style={S.sage} />
                                    <span style={{ ...S.mono, fontSize: "10px", color: "var(--color-text-muted)", letterSpacing: "0.1em", textTransform: "uppercase" }}>
                                        Sign In
                                    </span>
                                </div>
                                <h2 style={{
                                    ...S.serif,
                                    fontSize: "clamp(20px, 5vw, 26px)",
                                    color: "var(--color-cream)",
                                    fontWeight: 400,
                                    marginBottom: "12px",
                                    lineHeight: 1.4,
                                }}>
                                    Welcome back.
                                </h2>
                                <p style={{
                                    ...S.serif,
                                    fontSize: "14px",
                                    color: "var(--color-text-secondary)",
                                    marginBottom: "32px",
                                    lineHeight: 1.55,
                                }}>
                                    Enter your phone number to sign in.
                                </p>
                                <PhoneForm
                                    onSubmit={handlePhoneSubmit}
                                    onBeforeSubmit={handleBeforeSubmit}
                                    skipAnimation
                                />
                            </motion.div>
                        ) : step === "verify" ? (
                            <motion.div
                                key="verify-step"
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -10 }}
                                transition={{ duration: 0.4 }}
                                style={{ width: "100%" }}
                            >
                                {/* Header */}
                                <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "40px" }}>
                                    <ZienLogo size={28} style={S.sage} />
                                    <span style={{ ...S.mono, fontSize: "10px", color: "var(--color-text-muted)", letterSpacing: "0.1em", textTransform: "uppercase" }}>
                                        Sign In
                                    </span>
                                </div>
                                <h2 style={{
                                    ...S.serif,
                                    fontSize: "clamp(20px, 5vw, 26px)",
                                    color: "var(--color-cream)",
                                    fontWeight: 400,
                                    marginBottom: "40px",
                                    lineHeight: 1.4,
                                }}>
                                    Enter the code we texted you.
                                </h2>
                                <PinVerifyForm
                                    phone={phone}
                                    onSuccess={handleVerifySuccess}
                                    skipAnimation
                                />
                            </motion.div>
                        ) : (
                            <motion.div
                                key="redirect-step"
                                initial={{ opacity: 1 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                                transition={{ duration: 0.3 }}
                                style={{ width: "100%" }}
                            >
                                <div style={{ marginBottom: "16px" }}>
                                    {skipRedirectAnimation ? (
                                        <span style={{ ...S.serif, fontSize: "clamp(20px, 5vw, 26px)", ...S.cream, fontWeight: 400, lineHeight: 1.55, display: "block" }}>
                                            We haven&apos;t met yet.
                                        </span>
                                    ) : (
                                        <TypewriterText
                                            text="We haven't met yet."
                                            speed={55}
                                            delay={200}
                                            style={{ ...S.serif, fontSize: "clamp(20px, 5vw, 26px)", ...S.cream, fontWeight: 400, lineHeight: 1.55, display: "block" }}
                                            onComplete={() => setRedirectPhase("beat2")}
                                        />
                                    )}
                                </div>
                                {(skipRedirectAnimation || redirectPhase === "beat2" || redirectPhase === "buttons") && (
                                    <div style={{ marginBottom: "40px" }}>
                                        {skipRedirectAnimation ? (
                                            <span style={{ ...S.serif, fontSize: "clamp(20px, 5vw, 26px)", ...S.secondary, lineHeight: 1.55, display: "block" }}>
                                                Let&apos;s fix that.
                                            </span>
                                        ) : (
                                            <TypewriterText
                                                text="Let's fix that."
                                                speed={55}
                                                delay={200}
                                                style={{ ...S.serif, fontSize: "clamp(20px, 5vw, 26px)", ...S.secondary, lineHeight: 1.55, display: "block" }}
                                                onComplete={() => setRedirectPhase("buttons")}
                                            />
                                        )}
                                    </div>
                                )}
                                {(skipRedirectAnimation || redirectPhase === "buttons") && (
                                    <motion.div
                                        initial={skipRedirectAnimation ? false : { opacity: 0 }}
                                        animate={{ opacity: 1 }}
                                        transition={{ duration: skipRedirectAnimation ? 0 : 0.6 }}
                                        style={{ display: "flex", flexDirection: "column", gap: "12px" }}
                                    >
                                        <Button variant="ghost" size="md" fullWidth onClick={handleTryDifferentNumber}>
                                            Try a different number
                                        </Button>
                                        <Button variant="primary" size="md" fullWidth onClick={() => router.push("/onboarding?from=signin")}>
                                            Set up my account →
                                        </Button>
                                    </motion.div>
                                )}
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            </div>
        </div>
        </AuthGuard>
    );
}
