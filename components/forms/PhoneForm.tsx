'use client';

import { useState } from "react";
import { motion } from "framer-motion";
import { PhoneInput } from "@/components/ui/PhoneInput";
import { Button } from "@/components/ui/Button";
import { usePhoneVerification } from "@/hooks/usePhoneVerification";
import { validatePhone } from "@/lib/phoneValidation";
import { S } from "@/lib/styles";

interface PhoneFormProps {
    initialValue?: string;
    onSubmit: (phone: string) => void;
    /** If true, show elements instantly (no fade-in) */
    skipAnimation?: boolean;
    /** Optional async gate called after validation but before sendCode.
     *  Return false to abort the submit (caller handles the redirect). */
    onBeforeSubmit?: (phone: string) => Promise<boolean>;
}

export function PhoneForm({ initialValue = "", onSubmit, skipAnimation = false, onBeforeSubmit }: PhoneFormProps) {
    const [value, setValue] = useState(initialValue);
    const [loading, setLoading] = useState(false);
    const [checking, setChecking] = useState(false);
    const [error, setError] = useState("");
    const { sendCode } = usePhoneVerification();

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

        if (onBeforeSubmit) {
            setChecking(true);
            try {
                const shouldContinue = await onBeforeSubmit(value.trim());
                if (!shouldContinue) return;
            } finally {
                setChecking(false);
            }
        }

        setLoading(true);
        try {
            await sendCode(value.trim());
            onSubmit(value.trim());
        } catch {
            setError("Failed to send code. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <>
            <motion.div
                key={`phone-input-${skipAnimation ? "skip" : "play"}`}
                initial={skipAnimation ? false : { opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: skipAnimation ? 0 : 0.3, duration: skipAnimation ? 0 : 0.8 }}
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
            <motion.div
                initial={skipAnimation ? false : { opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: skipAnimation ? 0 : 0.6, duration: skipAnimation ? 0 : 0.5 }}
                style={{ display: "flex", justifyContent: "flex-end" }}
            >
                <Button variant="text" size="sm" onClick={handleSend} disabled={!isValidLength || loading || checking} data-action="form-submit">
                    {checking ? "Checking…" : loading ? "Sending…" : "Send code →"}
                </Button>
            </motion.div>
        </>
    );
}
