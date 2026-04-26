'use client';

import React, { useState, useEffect, useRef, useCallback } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { useOnboarding } from "@/context/OnboardingContext";
import { TypewriterTextHandle } from "@/components/ui/TypewriterText";
import { S } from "@/lib/styles";
import { resolveContinueAction, CONTINUE_BUTTON_SCREENS } from "@/app/onboarding/lib/actionResolver";
import { Screen1 } from "@/app/onboarding/screens/Screen1";
import { Screen2 } from "@/app/onboarding/screens/Screen2";
import { Screen3 } from "@/app/onboarding/screens/Screen3";
import { Screen4 } from "@/app/onboarding/screens/Screen4";
import { Screen5 } from "@/app/onboarding/screens/Screen5";
import { Screen6 } from "@/app/onboarding/screens/Screen6";
import { Screen7 } from "@/app/onboarding/screens/Screen7";
import { Screen8 } from "@/app/onboarding/screens/Screen8";
import { Screen9 } from "@/app/onboarding/screens/Screen9";
import { Screen10 } from "@/app/onboarding/screens/Screen10";
import { Screen11 } from "@/app/onboarding/screens/Screen11";

// ── Main Onboarding Page ──────────────────────────────────────────────────────
export default function OnboardingPage() {
    const { step, setStep, resetOnboarding } = useOnboarding();
    const router = useRouter();
    const searchParams = useSearchParams();
    const [mounted, setMounted] = useState(false);
    const activeTypewriterRefs = useRef<React.RefObject<TypewriterTextHandle | null>[]>([]);
    const [skipAnimation, setSkipAnimation] = useState(false);
    const [animationComplete, setAnimationComplete] = useState(false);
    const continueButtonRef = useRef<HTMLButtonElement>(null);

    // If arriving from /signin redirect, reset onboarding to Screen 1
    useEffect(() => {
        if (searchParams.get('from') === 'signin') {
            resetOnboarding();
            router.replace('/onboarding');
        }
    }, []); // eslint-disable-line react-hooks/exhaustive-deps

    useEffect(() => {
        setMounted(true);
    }, []);

    // Reset animation state when step changes
    useEffect(() => {
        setSkipAnimation(false);
        setAnimationComplete(false);
        activeTypewriterRefs.current = [];
    }, [step]);

    const next = useCallback(() => {
        setSkipAnimation(false);
        setStep(s => s + 1);
    }, [setStep]);
    const back = useCallback(() => {
        setSkipAnimation(true);
        setStep(s => s - 1);
    }, [setStep]);

    const handleRegisterRefs = useCallback((refs: React.RefObject<TypewriterTextHandle | null>[]) => {
        activeTypewriterRefs.current = refs;
    }, []);

    const handleAnimationComplete = useCallback(() => {
        setAnimationComplete(true);
    }, []);

    // Handle "Continue" action — delegates to the pure action resolver
    const handleContinue = useCallback(() => {
        const refs = activeTypewriterRefs.current;
        const typewriterAllComplete = refs.length === 0 || refs.every(r => r.current?.isComplete);

        const action = resolveContinueAction(step, skipAnimation, typewriterAllComplete, animationComplete);

        switch (action) {
            case 'skip-typewriter':
                refs.forEach(r => r.current?.skip());
                setSkipAnimation(true);
                setAnimationComplete(true);
                return;
            case 'skip-animations':
                refs.forEach(r => r.current?.skip());
                setSkipAnimation(true);
                setAnimationComplete(true);
                return;
            case 'advance':
                next();
                return;
            case 'submit': {
                const submitBtn = document.querySelector("[data-action='form-submit']") as HTMLButtonElement;
                if (submitBtn && !submitBtn.disabled) {
                    submitBtn.click();
                }
                return;
            }
            case 'start-call': {
                const startBtn = document.querySelector("[data-action='start-call']") as HTMLButtonElement;
                startBtn?.click();
                return;
            }
            case 'noop':
            default:
                return;
        }
    }, [skipAnimation, step, next, animationComplete]);

    // Focus the Continue button when it appears (accessibility)
    useEffect(() => {
        if (animationComplete && CONTINUE_BUTTON_SCREENS.has(step)) {
            // Small delay to let the button animate in
            const timer = setTimeout(() => {
                continueButtonRef.current?.focus();
            }, 100);
            return () => clearTimeout(timer);
        }
    }, [animationComplete, step]);

    // Global Enter key handler — applies skip-first policy everywhere,
    // including when focused inside form inputs.
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key !== "Enter") return;

            const target = e.target as HTMLElement;
            const tag = target?.tagName;
            const isEditable = tag === "TEXTAREA" || target?.isContentEditable;

            // Never intercept Enter inside textareas or contenteditable
            if (isEditable) return;

            // Inside an input/select: keep Enter routing consistent with global
            // continue logic (skip first, then submit/advance).
            if (tag === "INPUT" || tag === "SELECT") {
                e.preventDefault();
                handleContinue();
                return;
            }

            // Not in any interactive element — always use handleContinue
            e.preventDefault();
            handleContinue();
        };

        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
    }, [handleContinue, skipAnimation]);

    const screens: Record<number, React.ReactNode> = {
        1: <Screen1 key={1} registerRefs={handleRegisterRefs} skipAnimation={skipAnimation} onAnimationComplete={handleAnimationComplete} />,
        2: <Screen2 key={2} registerRefs={handleRegisterRefs} skipAnimation={skipAnimation} onAnimationComplete={handleAnimationComplete} />,
        3: <Screen3 key={3} registerRefs={handleRegisterRefs} skipAnimation={skipAnimation} onAnimationComplete={handleAnimationComplete} />,
        4: <Screen4 key={4} skipAnimation={skipAnimation} onAnimationComplete={handleAnimationComplete} />,
        5: <Screen5 key={5} onNext={next} skipAnimation={skipAnimation} registerRefs={handleRegisterRefs} onAnimationComplete={handleAnimationComplete} />,
        6: <Screen6 key={6} onNext={next} skipAnimation={skipAnimation} registerRefs={handleRegisterRefs} onAnimationComplete={handleAnimationComplete} />,
        7: <Screen7 key={7} registerRefs={handleRegisterRefs} skipAnimation={skipAnimation} onAnimationComplete={handleAnimationComplete} />,
        8: <Screen8 key={8} registerRefs={handleRegisterRefs} skipAnimation={skipAnimation} onAnimationComplete={handleAnimationComplete} />,
        9: <Screen9 key={9} onNext={next} skipAnimation={skipAnimation} registerRefs={handleRegisterRefs} onAnimationComplete={handleAnimationComplete} />,
        10: <Screen10 key={10} onNext={next} skipAnimation={skipAnimation} onAnimationComplete={handleAnimationComplete} />,
        11: <Screen11 key={11} skipAnimation={skipAnimation} onAnimationComplete={handleAnimationComplete} />,
    };

    // Hydration safety: don't render until mounted to ensure state is consistent
    if (!mounted) {
        return <div style={{ minHeight: "100vh", backgroundColor: "var(--color-bg)" }} />;
    }

    const currentScreen = screens[step] || screens[1];

    return (
        <div style={{ position: "relative", flex: 1, display: "flex", alignItems: "center", justifyContent: "center", width: "100%", padding: "24px", minHeight: "100dvh" }}>
            {/* Back button — bottom-left, always visible, mobile-safe */}
            <AnimatePresence>
                <motion.button
                    key="back"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.5 }}
                    onClick={step === 1 ? () => router.push('/') : back}
                    style={{
                        position: "absolute",
                        bottom: "max(env(safe-area-inset-bottom, 24px), 24px)",
                        left: "24px",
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
            </AnimatePresence>

            {/* Continue button — bottom-right, visible on narrative screens */}
            <AnimatePresence>
                {CONTINUE_BUTTON_SCREENS.has(step) && animationComplete && (
                    <motion.button
                        ref={continueButtonRef}
                        key="continue"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.5 }}
                        onClick={handleContinue}
                        style={{
                            position: "absolute",
                            bottom: "max(env(safe-area-inset-bottom, 24px), 24px)",
                            right: "24px",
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
                            outline: "none",
                        }}
                    >
                        Continue →
                    </motion.button>
                )}
            </AnimatePresence>

            <AnimatePresence mode="wait">
                {currentScreen}
            </AnimatePresence>
        </div>
    );
}
