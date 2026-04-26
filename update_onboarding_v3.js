const fs = require('fs');

const content = \`
'use client';

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useRouter } from "next/navigation";
import { useOnboarding } from "@/context/OnboardingContext";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { PhoneInput } from "@/components/ui/PhoneInput";
import { PinInput } from "@/components/ui/PinInput";
import { ZienLogo } from "@/components/ZienLogo";
import { usePhoneVerification } from "@/hooks/usePhoneVerification";
import { useCall } from "@/hooks/useCall";
import { TypewriterText } from "@/components/ui/TypewriterText";
import { FloatingAction } from "@/components/NavigationBar";

const S = {
    serif: { fontFamily: "var(--font-playfair, 'Playfair Display', serif)" },
    mono: { fontFamily: "var(--font-jetbrains, 'JetBrains Mono', monospace)" },
    sans: { fontFamily: "var(--font-inter, Inter, sans-serif)" },
    cream: { color: "var(--color-cream)" },
    secondary: { color: "var(--color-text-secondary)" },
    muted: { color: "var(--color-text-muted)" },
    sage: { color: "var(--color-sage)" },
};

const fadeUp = {
    initial: { opacity: 0 },
    animate: { opacity: 1 },
    exit: { opacity: 0 },
};

const easeCustom = [0.25, 0.46, 0.45, 0.94] as const;

// ── Screen 1: The Hook ────────────────────────────────────────────────────────
function Screen1({ onNext }: { onNext: () => void }) {
    return (
        <motion.div key="s1" initial={{ opacity: 1 }} exit={{ opacity: 0, y: -10 }}>
            <div style={{ marginBottom: "120px" }}>
                <TypewriterText
                    text="Most people lose sight of the life they want,"
                    speed={30}
                    delay={100}
                    style={{ ...S.serif, fontSize: "clamp(20px, 5vw, 26px)", lineHeight: 1.55, ...S.cream, marginBottom: "16px", display: "block" }}
                />
                <TypewriterText
                    text="because the day's details take over."
                    speed={30}
                    delay={1800}
                    style={{ ...S.serif, fontSize: "clamp(20px, 5vw, 26px)", lineHeight: 1.55, ...S.secondary, display: "block" }}
                />
            </div>
            <FloatingAction>
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 3.5, duration: 0.8 }}>
                    <Button variant="ghost" size="sm" onClick={onNext}>Continue</Button>
                </motion.div>
            </FloatingAction>
        </motion.div>
    );
}

// ── Screen 2: The Empathy ─────────────────────────────────────────────────────
function Screen2({ onNext }: { onNext: () => void }) {
    return (
        <motion.div key="s2" initial={{ opacity: 1 }} exit={{ opacity: 0, y: -10 }}>
            <div style={{ marginBottom: "120px" }}>
                <TypewriterText
                    text="You already know what to do."
                    speed={30}
                    delay={100}
                    style={{ ...S.serif, fontSize: "clamp(20px, 5vw, 26px)", lineHeight: 1.55, ...S.cream, fontWeight: 500, marginBottom: "16px", display: "block" }}
                />
                <TypewriterText
                    text="The hard part is keeping it in sight."
                    speed={30}
                    delay={1400}
                    style={{ ...S.serif, fontSize: "clamp(20px, 5vw, 26px)", lineHeight: 1.55, ...S.secondary, display: "block" }}
                />
            </div>
            <FloatingAction>
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 2.8, duration: 0.8 }}>
                    <Button variant="ghost" size="sm" onClick={onNext}>Continue</Button>
                </motion.div>
            </FloatingAction>
        </motion.div>
    );
}

// ── Screen 3: The Escalation ──────────────────────────────────────────────────
function Screen3({ onNext }: { onNext: () => void }) {
    return (
        <motion.div key="s3" initial={{ opacity: 1 }} exit={{ opacity: 0, y: -10 }}>
            <div style={{ marginBottom: "120px", display: "flex", flexDirection: "column", gap: "32px" }}>
                <TypewriterText
                    text="But what if you could keep it in sight?"
                    speed={30}
                    delay={100}
                    style={{ ...S.serif, fontSize: "clamp(19px, 4.5vw, 24px)", lineHeight: 1.55, ...S.cream, margin: 0, display: "block" }}
                />
                <TypewriterText
                    text="What if it only took five minutes?"
                    speed={30}
                    delay={1600}
                    style={{ ...S.serif, fontSize: "clamp(19px, 4.5vw, 24px)", lineHeight: 1.55, ...S.cream, margin: 0, display: "block" }}
                />
                <TypewriterText
                    text="What if it started today?"
                    speed={30}
                    delay={3100}
                    style={{ ...S.serif, fontSize: "clamp(19px, 4.5vw, 24px)", lineHeight: 1.55, ...S.cream, margin: 0, display: "block" }}
                />
            </div>
            <FloatingAction>
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 4.5, duration: 0.8 }}>
                    <Button variant="ghost" size="sm" onClick={onNext}>Continue</Button>
                </motion.div>
            </FloatingAction>
        </motion.div>
    );
}

// ── Screen 4: The Identity ────────────────────────────────────────────────────
function Screen4({ onNext }: { onNext: () => void }) {
    return (
        <motion.div key="s4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 1.2, ease: easeCustom }}>
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center", gap: "32px", marginBottom: "120px" }}>
                <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "24px" }}>
                    <ZienLogo size={80} style={S.cream} />
                    <h1 style={{ ...S.serif, fontSize: "clamp(28px, 7vw, 36px)", fontWeight: 400, ...S.cream, margin: 0, letterSpacing: "-0.02em" }}>
                        We are Zien.
                    </h1>
                </div>

                <div style={{ display: "flex", flexDirection: "column", gap: "24px", marginTop: "16px" }}>
                    <p style={{ ...S.serif, fontStyle: "italic", fontSize: "16px", ...S.secondary, margin: 0, lineHeight: 1.6 }}>
                        In Dutch, <em>zien</em> is the verb &ldquo;to see.&rdquo;
                    </p>

                    <p style={{ ...S.serif, fontSize: "clamp(17px, 4vw, 20px)", ...S.cream, margin: 0, lineHeight: 1.65 }}>
                        We help you <em>zien</em> your days, making them <span style={{ fontWeight: 400, color: "var(--color-sage)" }}>chronicled, clear, and actionable</span>.
                    </p>

                    <p style={{ ...S.serif, fontSize: "clamp(17px, 4vw, 20px)", ...S.cream, margin: 0, lineHeight: 1.65 }}>
                        We call. You speak. We listen.<br />
                        Then we turn your words into tomorrow&apos;s plan.
                    </p>
                </div>
            </div>

            <FloatingAction>
                <Button variant="ghost" size="sm" onClick={onNext}>Continue</Button>
            </FloatingAction>
        </motion.div>
    );
}

// ── Screen 5: The Name ────────────────────────────────────────────────────────
function Screen5({ onNext }: { onNext: () => void }) {
    const { name, setName } = useOnboarding();
    const [value, setValue] = useState(name);

    const handleNext = () => {
        if (!value.trim()) return;
        setName(value.trim());
        onNext();
    };

    return (
        <motion.div key="s5" {...fadeUp} transition={{ duration: 0.5, ease: easeCustom }}>
            <motion.h2
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.5, delay: 0.1 }}
                style={{ ...S.serif, fontSize: "clamp(22px, 5vw, 28px)", ...S.cream, marginBottom: "40px", lineHeight: 1.4, fontWeight: 400 }}
            >
                What&apos;s your name?
            </motion.h2>
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.4, duration: 0.8 }}
                style={{ marginBottom: "120px" }}
            >
                <Input
                    variant="minimal"
                    label="Name"
                    value={value}
                    onChange={e => setValue(e.target.value)}
                    onKeyDown={e => e.key === "Enter" && handleNext()}
                    autoFocus
                    placeholder="Your name"
                />
            </motion.div>
            <FloatingAction>
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.8, duration: 0.8 }}>
                    <Button variant="ghost" size="sm" onClick={handleNext} disabled={!value.trim()}>
                        Next
                    </Button>
                </motion.div>
            </FloatingAction>
        </motion.div>
    );
}

// ── Screen 6: The Pronunciation ───────────────────────────────────────────────
function Screen6({ onNext }: { onNext: () => void }) {
    const { pronunciation, setPronunciation } = useOnboarding();
    const [value, setValue] = useState(pronunciation);

    const handleNext = () => {
        setPronunciation(value.trim());
        onNext();
    };

    return (
        <motion.div key="s6" {...fadeUp} transition={{ duration: 0.5, ease: easeCustom }}>
            <div style={{ marginBottom: "40px" }}>
                <motion.p
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.1, duration: 0.8 }}
                    style={{ ...S.serif, fontSize: "clamp(18px, 4.5vw, 22px)", ...S.cream, marginBottom: "8px", lineHeight: 1.5, fontStyle: "italic" }}
                >
                    We pronounce Zien like &ldquo;Zeen.&rdquo;
                </motion.p>
                <motion.p
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.4, duration: 0.8 }}
                    style={{ ...S.mono, fontSize: "10px", ...S.muted, letterSpacing: "0.05em" }}
                >
                    (Rhymes with &ldquo;seen.&rdquo;)
                </motion.p>

                <motion.p
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.8, duration: 0.8 }}
                    style={{ ...S.serif, fontSize: "clamp(18px, 4.5vw, 22px)", ...S.cream, marginTop: "32px", marginBottom: "0", lineHeight: 1.5 }}
                >
                    How do you pronounce your name?
                </motion.p>
            </div>

            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.2, duration: 0.8 }} style={{ marginBottom: "120px" }}>
                <Input
                    variant="minimal"
                    label="Pronunciation (phonetic)"
                    hint={'Example: "SAIR-uh", "Yobe"'}
                    value={value}
                    onChange={e => setValue(e.target.value)}
                    onKeyDown={e => e.key === "Enter" && handleNext()}
                    autoFocus
                    placeholder={\`How should we say it?\`}
                />
            </motion.div>

            <FloatingAction>
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.6, duration: 0.8 }}>
                    <Button variant="ghost" size="sm" onClick={handleNext}>Next</Button>
                </motion.div>
            </FloatingAction>
        </motion.div>
    );
}

// ── Screen 7: The Briefing ────────────────────────────────────────────────────
function Screen7({ onNext }: { onNext: () => void }) {
    const { name } = useOnboarding();

    return (
        <motion.div key="s7" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <div style={{ marginBottom: "120px" }}>
                <motion.h2
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.8, ease: easeCustom }}
                    style={{ ...S.serif, fontSize: "clamp(24px, 6vw, 30px)", ...S.cream, fontWeight: 400, marginBottom: "32px", lineHeight: 1.3 }}
                >
                    Alright, {name}.
                </motion.h2>

                <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                    <motion.p
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 1.0, duration: 0.8 }}
                        style={{ ...S.mono, fontSize: "11px", ...S.muted, letterSpacing: "0.1em", margin: 0, textTransform: "uppercase" }}
                    >
                        Five questions. One at a time.
                    </motion.p>
                    <motion.p
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 2.0, duration: 0.8 }}
                        style={{ ...S.mono, fontSize: "11px", ...S.muted, letterSpacing: "0.1em", margin: 0, textTransform: "uppercase" }}
                    >
                        You answer fully. We wait.
                    </motion.p>
                    <motion.p
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 3.0, duration: 0.8 }}
                        style={{ ...S.mono, fontSize: "11px", ...S.muted, letterSpacing: "0.1em", margin: 0, textTransform: "uppercase" }}
                    >
                        Then we ask the next question.
                    </motion.p>
                </div>
            </div>

            <FloatingAction>
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 4.0, duration: 0.8 }}>
                    <Button variant="ghost" size="sm" onClick={onNext}>Continue</Button>
                </motion.div>
            </FloatingAction>
        </motion.div>
    );
}

// ── Screen 8: The Promise ─────────────────────────────────────────────────────
function Screen8({ onNext }: { onNext: () => void }) {
    return (
        <motion.div key="s8" {...fadeUp} transition={{ duration: 0.5, ease: easeCustom }}>
            <div style={{ marginBottom: "120px" }}>
                <motion.p
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.1, duration: 0.8 }}
                    style={{ ...S.mono, fontSize: "9px", ...S.muted, letterSpacing: "0.15em", textTransform: "uppercase", marginBottom: "20px" }}
                >
                    When the call ends:
                </motion.p>
                <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
                    <motion.p
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.8, duration: 0.8 }}
                        style={{ ...S.serif, fontSize: "clamp(18px, 4.5vw, 22px)", ...S.cream, lineHeight: 1.65, display: "block", margin: 0 }}
                    >
                        You get a plan for tomorrow — pulled from your own words.
                    </motion.p>
                    <motion.p
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 1.8, duration: 0.8 }}
                        style={{ ...S.serif, fontSize: "clamp(18px, 4.5vw, 22px)", ...S.cream, lineHeight: 1.65, display: "block", margin: 0 }}
                    >
                        And over time, you start seeing the patterns in how you live.
                    </motion.p>
                </div>
            </div>
            <FloatingAction>
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 2.8, duration: 0.8 }}>
                    <Button variant="ghost" size="sm" onClick={onNext}>Continue</Button>
                </motion.div>
            </FloatingAction>
        </motion.div>
    );
}

// ── Screen 9: The Phone Number ────────────────────────────────────────────────
function Screen9({ onNext }: { onNext: () => void }) {
    const { phoneNumber, setPhoneNumber } = useOnboarding();
    const [value, setValue] = useState(phoneNumber);
    const [loading, setLoading] = useState(false);
    const { sendCode } = usePhoneVerification();

    const handleSend = async () => {
        if (!value.trim()) return;
        setLoading(true);
        setPhoneNumber(value.trim());
        await sendCode(value.trim());
        setLoading(false);
        onNext();
    };

    return (
        <motion.div key="s9" {...fadeUp} transition={{ duration: 0.5, ease: easeCustom }}>
            <motion.h2
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.1, duration: 0.8 }}
                style={{ ...S.serif, fontSize: "clamp(20px, 5vw, 26px)", ...S.cream, fontWeight: 400, marginBottom: "12px", lineHeight: 1.4 }}
            >
                Where should we call you for your first check-in?
            </motion.h2>
            <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.5, duration: 0.8 }}
                style={{ ...S.serif, fontSize: "14px", ...S.secondary, marginBottom: "32px", lineHeight: 1.55 }}
            >
                We&apos;ll only call when you&apos;re ready.
            </motion.p>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.8, duration: 0.8 }} style={{ marginBottom: "120px" }}>
                <p style={{ ...S.mono, fontSize: "9px", ...S.secondary, letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: "8px" }}>
                    Phone number
                </p>
                <PhoneInput value={value} onChange={setValue} />
            </motion.div>
            <FloatingAction>
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.2, duration: 0.8 }}>
                    <Button variant="ghost" size="sm" onClick={handleSend} disabled={!value.trim() || loading}>
                        {loading ? "Sending" : "Send code"}
                    </Button>
                </motion.div>
            </FloatingAction>
        </motion.div>
    );
}

// ── Screen 10: The Verification ───────────────────────────────────────────────
function Screen10({ onNext }: { onNext: () => void }) {
    const { setPhoneVerified } = useOnboarding();
    const [code, setCode] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(false);
    const { verifyCode } = usePhoneVerification();

    const handleVerify = async (val?: string) => {
        const finalCode = val || code;
        if (finalCode.length < 6) return;
        setLoading(true);
        setError(false);
        const result = await verifyCode(finalCode);
        setLoading(false);
        if (result.success) {
            setPhoneVerified(true);
            onNext();
        } else {
            setError(true);
            setCode("");
        }
    };

    return (
        <motion.div key="s10" {...fadeUp} transition={{ duration: 0.5, ease: easeCustom }}>
            <motion.h2
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.1, duration: 0.8 }}
                style={{ ...S.serif, fontSize: "clamp(20px, 5vw, 26px)", ...S.cream, fontWeight: 400, marginBottom: "40px", lineHeight: 1.4 }}
            >
                Enter the code we texted you.
            </motion.h2>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4, duration: 0.8 }} style={{ marginBottom: "120px" }}>
                <PinInput
                    value={code}
                    onChange={setCode}
                    onComplete={handleVerify}
                    error={error}
                    length={6}
                />
                {error && (
                    <p style={{ ...S.mono, fontSize: "9px", color: "var(--color-error)", textAlign: "center", marginTop: "12px", letterSpacing: "0.05em" }}>
                        Invalid code. Try again.
                    </p>
                )}
            </motion.div>
            <FloatingAction>
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.6, duration: 0.8 }}>
                    <Button
                        variant="ghost" size="sm"
                        onClick={() => handleVerify()}
                        disabled={code.length < 6 || loading}
                    >
                        {loading ? "..." : "Verify"}
                    </Button>
                </motion.div>
            </FloatingAction>
        </motion.div>
    );
}

// ── Screen 11: The Launch ─────────────────────────────────────────────────────
function Screen11() {
    const { phoneNumber } = useOnboarding();
    const router = useRouter();
    const { initiateCall } = useCall();
    const [loading, setLoading] = useState(false);

    const handleStart = async () => {
        setLoading(true);
        await initiateCall(phoneNumber);
        setLoading(false);
        router.push("/processing");
    };

    return (
        <motion.div key="s11" {...fadeUp} transition={{ duration: 0.5, ease: easeCustom }}>
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.1, duration: 0.8, ease: easeCustom }}
                style={{ marginBottom: "120px" }}
            >
                <h2 style={{ ...S.serif, fontSize: "clamp(28px, 7vw, 38px)", ...S.cream, fontWeight: 400, margin: 0, lineHeight: 1.25 }}>
                    You&apos;re set.
                </h2>
                <h2 style={{ ...S.serif, fontSize: "clamp(28px, 7vw, 38px)", ...S.cream, fontWeight: 400, margin: 0, lineHeight: 1.25, fontStyle: "italic" }}>
                    Ready?
                </h2>
            </motion.div>

            <FloatingAction>
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.8, duration: 0.8 }}
                    style={{ display: "flex", gap: "8px" }}
                >
                    <Button variant="text" size="sm" onClick={() => alert("Scheduling coming soon.")}>
                        Schedule
                    </Button>
                    <Button variant="primary" size="sm" onClick={handleStart} disabled={loading}>
                        {loading ? "..." : "Start call"}
                    </Button>
                </motion.div>
            </FloatingAction>
        </motion.div>
    );
}

// ── Main Onboarding Page ──────────────────────────────────────────────────────
export default function OnboardingPage() {
    const { step, setStep } = useOnboarding();
    const next = () => setStep(s => s + 1);

    const screens: Record<number, React.ReactNode> = {
        1: <Screen1 key={1} onNext={next} />,
        2: <Screen2 key={2} onNext={next} />,
        3: <Screen3 key={3} onNext={next} />,
        4: <Screen4 key={4} onNext={next} />,
        5: <Screen5 key={5} onNext={next} />,
        6: <Screen6 key={6} onNext={next} />,
        7: <Screen7 key={7} onNext={next} />,
        8: <Screen8 key={8} onNext={next} />,
        9: <Screen9 key={9} onNext={next} />,
        10: <Screen10 key={10} onNext={next} />,
        11: <Screen11 key={11} />,
    };

    return (
        <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", width: "100%", paddingBottom: "100px" }}>
            <AnimatePresence mode="wait">
                {screens[step]}
            </AnimatePresence>
        </div>
    );
}
\`

fs.writeFileSync('app/onboarding/page.tsx', content);

