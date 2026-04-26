'use client';

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { PinInput } from "@/components/ui/PinInput";
import { Button } from "@/components/ui/Button";
import { usePhoneVerification } from "@/hooks/usePhoneVerification";
import { S } from "@/lib/styles";

const COOLDOWN_SECONDS = 30;

interface PinVerifyFormProps {
    phone: string;
    onSuccess: () => void;
    onResend?: () => void;
    /** If true, show elements instantly (no fade-in) */
    skipAnimation?: boolean;
}

export function PinVerifyForm({ phone, onSuccess, onResend, skipAnimation = false }: PinVerifyFormProps) {
    const [code, setCode] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(false);
    const [networkError, setNetworkError] = useState("");
    const [resending, setResending] = useState(false);
    const [cooldown, setCooldown] = useState(COOLDOWN_SECONDS);
    const { verifyCode, sendCode } = usePhoneVerification();

    // Cooldown timer — starts immediately (code was just sent)
    useEffect(() => {
        if (cooldown <= 0) return;
        const timer = setInterval(() => {
            setCooldown(c => {
                if (c <= 1) { clearInterval(timer); return 0; }
                return c - 1;
            });
        }, 1000);
        return () => clearInterval(timer);
    }, [cooldown]);

    const handleVerify = async (val?: string) => {
        const finalCode = val || code;
        if (finalCode.length < 6) return;
        setLoading(true);
        setError(false);
        setNetworkError("");
        try {
            const result = await verifyCode(finalCode);
            if (result.success) {
                onSuccess();
            } else {
                setError(true);
                setCode("");
            }
        } catch {
            setNetworkError("Verification failed. Please try again.");
            setCode("");
        } finally {
            setLoading(false);
        }
    };

    const handleResend = async () => {
        if (resending || cooldown > 0) return;
        setResending(true);
        try {
            await sendCode(phone);
            onResend?.();
            setCooldown(COOLDOWN_SECONDS);
        } catch {
            setNetworkError("Failed to resend code.");
        } finally {
            setResending(false);
        }
    };

    return (
        <>
            <motion.div
                key={`verify-input-${skipAnimation ? "skip" : "play"}`}
                initial={skipAnimation ? false : { opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: skipAnimation ? 0 : 0.2, duration: skipAnimation ? 0 : 0.8 }}
                style={{ marginBottom: "32px" }}
            >
                <PinInput
                    value={code}
                    onChange={setCode}
                    onComplete={handleVerify}
                    error={error}
                    length={6}
                    disabled={loading}
                />
                {error && (
                    <p style={{ ...S.mono, fontSize: "9px", color: "var(--color-error)", textAlign: "center", marginTop: "12px", letterSpacing: "0.05em" }}>
                        Invalid code. Try again.
                    </p>
                )}
                {networkError && (
                    <p style={{ ...S.mono, fontSize: "9px", color: "var(--color-error)", textAlign: "center", marginTop: "12px", letterSpacing: "0.05em" }}>
                        {networkError}
                    </p>
                )}
            </motion.div>
            <motion.div
                initial={skipAnimation ? false : { opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: skipAnimation ? 0 : 0.5, duration: skipAnimation ? 0 : 0.5 }}
                style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}
            >
                <button
                    onClick={handleResend}
                    disabled={resending || cooldown > 0}
                    style={{
                        ...S.mono,
                        fontSize: "10px",
                        color: "var(--color-text-muted)",
                        background: "none",
                        border: "none",
                        cursor: (resending || cooldown > 0) ? "not-allowed" : "pointer",
                        letterSpacing: "0.05em",
                        padding: "8px 0",
                        opacity: (resending || cooldown > 0) ? 0.4 : 1,
                        position: "relative",
                        display: "flex",
                        alignItems: "center",
                        height: "20px",
                        overflow: "hidden"
                    }}
                >
                    <AnimatePresence mode="popLayout" initial={false}>
                        {resending ? (
                            <motion.span key="sending" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.2 }}>
                                Sending…
                            </motion.span>
                        ) : cooldown > 0 ? (
                            <motion.span key="cooldown" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.2 }}>
                                Resend code ({cooldown}s)
                            </motion.span>
                        ) : (
                            <motion.span key="resend" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.2 }}>
                                Resend code
                            </motion.span>
                        )}
                    </AnimatePresence>
                </button>
                <Button
                    variant="text" size="sm"
                    onClick={() => handleVerify()}
                    disabled={code.trim().length < 6 || loading}
                    data-action="form-submit"
                >
                    {loading ? "…" : "Verify →"}
                </Button>
            </motion.div>
        </>
    );
}
