'use client';

import React from "react";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import { useOnboarding } from "@/context/OnboardingContext";
import { AuthGuard } from "@/components/AuthGuard";
import { Button } from "@/components/ui/Button";
const S = {
    serif: { fontFamily: "var(--font-playfair, 'Playfair Display', serif)" },
    mono: { fontFamily: "var(--font-jetbrains, 'JetBrains Mono', monospace)" },
    sans: { fontFamily: "var(--font-inter, Inter, sans-serif)" },
    cream: { color: "var(--color-cream)" },
    secondary: { color: "var(--color-text-secondary)" },
    muted: { color: "var(--color-text-muted)" },
    sage: { color: "var(--color-sage)" },
};

const REFERRER_KEY = 'zien_transcript_referrer';

export default function TranscriptPage() {
    const router = useRouter();
    const { transcript } = useOnboarding();

    const referrer = (() => {
        try { return sessionStorage.getItem(REFERRER_KEY) || '/home'; }
        catch { return '/home'; }
    })();

    const handleBack = () => router.push(referrer);

    return (
        <AuthGuard requireAuth>
        <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] }}
            style={{
                minHeight: "100dvh",
                backgroundColor: "var(--color-bg)",
                width: "100%",
                maxWidth: "600px",
                margin: "0 auto",
                padding: "24px"
            }}
        >
            {/* Simple static back button — top-left, no blur, no border */}
            <div style={{ padding: "16px 0", marginBottom: "24px" }}>
                <Button variant="text" size="sm" onClick={handleBack}>
                    &larr; Back
                </Button>
            </div>

            {/* Page title — serif, document-like */}
            <h1 style={{ ...S.serif, fontSize: "20px", fontWeight: 400, ...S.cream, margin: 0, marginBottom: "48px" }}>
                Your Transcript
            </h1>

            {/* Q&A List */}
            <div style={{ display: "flex", flexDirection: "column", gap: "48px" }}>
                {transcript?.map((entry, i) => (
                    <motion.div
                        key={i}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: i * 0.1 + 0.3 }}
                        style={{ display: "flex", flexDirection: "column", gap: "16px" }}
                    >
                        <h3 style={{ ...S.serif, fontSize: "16px", ...S.secondary, fontStyle: "italic", margin: 0, lineHeight: "1.4" }}>
                            {entry.question}
                        </h3>
                        <p style={{ ...S.sans, fontSize: "14px", ...S.cream, margin: 0, lineHeight: "1.65", paddingLeft: "16px", borderLeft: "2px solid var(--color-border-subtle)" }}>
                            {entry.answer}
                        </p>
                    </motion.div>
                ))}
            </div>

            {/* Footer Button */}
            <div style={{ marginTop: "80px", paddingBottom: "40px" }}>
                <Button variant="text" size="lg" fullWidth onClick={handleBack}>
                    &larr; Back to your Zien
                </Button>
            </div>
        </motion.div>
        </AuthGuard>
    );
}
