'use client';

import React, { useRef, useEffect, useState } from "react";
import { motion } from "framer-motion";
import { TypewriterText, TypewriterTextHandle } from "@/components/ui/TypewriterText";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Screen } from "@/app/onboarding/components/Screen";
import { useOnboarding } from "@/context/OnboardingContext";
import { S } from "@/lib/styles";

// ── Screen 6: The Pronunciation ───────────────────────────────────────────────
export function Screen6({ onNext, skipAnimation, registerRefs, onAnimationComplete }: { onNext: () => void; skipAnimation?: boolean; registerRefs?: (refs: React.RefObject<TypewriterTextHandle | null>[]) => void; onAnimationComplete?: () => void }) {
    const { pronunciation, setPronunciation } = useOnboarding();
    const [value, setValue] = useState(pronunciation);
    const ref1 = useRef<TypewriterTextHandle>(null);
    const ref2 = useRef<TypewriterTextHandle>(null);

    useEffect(() => { registerRefs?.([ref1, ref2]); }, [registerRefs]);
    useEffect(() => { if (skipAnimation) { ref1.current?.skip(); ref2.current?.skip(); } }, [skipAnimation]);

    const handleNext = () => {
        if (!value.trim()) return;
        setPronunciation(value.trim());
        onNext();
    };

    return (
        <Screen 
            kind="form" 
            skipAnimation={skipAnimation} 
            onAnimationComplete={onAnimationComplete}
            renderSubmitButton={() => (
                <Button variant="text" size="sm" onClick={handleNext} disabled={!value.trim()} data-action="form-submit">Next →</Button>
            )}
        >
            <div style={{ marginBottom: "40px" }}>
                <TypewriterText
                    ref={ref1}
                    text='We pronounce Zien like "Zeen."'
                    speed={skipAnimation ? 0 : 55}
                    delay={skipAnimation ? 0 : 200}
                    style={{ ...S.serif, fontSize: "clamp(18px, 4.5vw, 22px)", ...S.cream, marginBottom: "8px", lineHeight: 1.5, fontStyle: "italic", display: "block" }}
                />
                <motion.p
                    key={`pronunciation-rhyme-${skipAnimation ? "skip" : "play"}`}
                    initial={skipAnimation ? false : { opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: skipAnimation ? 0 : 2.2, duration: skipAnimation ? 0 : 1.0 }}
                    style={{ ...S.mono, fontSize: "10px", ...S.muted, letterSpacing: "0.05em" }}
                >
                    (Rhymes with &ldquo;seen.&rdquo;)
                </motion.p>

                <TypewriterText
                    ref={ref2}
                    text="How do you pronounce your name?"
                    speed={skipAnimation ? 0 : 55}
                    delay={skipAnimation ? 0 : 3500}
                    style={{ ...S.serif, fontSize: "clamp(18px, 4.5vw, 22px)", ...S.cream, marginTop: "32px", marginBottom: "0", lineHeight: 1.5, display: "block" }}
                />
            </div>

            <motion.div
                key={`pronunciation-input-${skipAnimation ? "skip" : "play"}`}
                initial={skipAnimation ? false : { opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: skipAnimation ? 0 : 5.5, duration: skipAnimation ? 0 : 1.0 }}
                style={{ marginBottom: "32px" }}
            >
                <Input
                    variant="minimal"
                    label="Pronunciation (phonetic)"
                    hint={'Example: "SAIR-uh", "Yobe"'}
                    value={value}
                    onChange={e => setValue(e.target.value)}
                    autoFocus
                    placeholder="How should we say it?"
                />
            </motion.div>
        </Screen>
    );
}
