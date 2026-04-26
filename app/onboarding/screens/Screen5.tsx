'use client';

import { useState, useRef, useEffect } from "react";
import { motion } from "framer-motion";
import { TypewriterText, TypewriterTextHandle } from "@/components/ui/TypewriterText";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Screen } from "@/app/onboarding/components/Screen";
import { useOnboarding } from "@/context/OnboardingContext";
import { S } from "@/lib/styles";

// ── Screen 5: The Name ────────────────────────────────────────────────────────
export function Screen5({ onNext, skipAnimation, registerRefs, onAnimationComplete }: { onNext: () => void; skipAnimation?: boolean; registerRefs?: (refs: React.RefObject<TypewriterTextHandle | null>[]) => void; onAnimationComplete?: () => void }) {
    const { name, setName } = useOnboarding();
    const [value, setValue] = useState(name);
    const ref1 = useRef<TypewriterTextHandle>(null);

    useEffect(() => { registerRefs?.([ref1]); }, [registerRefs]);
    useEffect(() => { if (skipAnimation) { ref1.current?.skip(); } }, [skipAnimation]);

    const handleNext = () => {
        if (!value.trim()) return;
        setName(value.trim());
        onNext();
    };

    return (
        <Screen 
            kind="form" 
            skipAnimation={skipAnimation} 
            onAnimationComplete={onAnimationComplete}
            renderSubmitButton={() => (
                <Button variant="text" size="sm" onClick={handleNext} disabled={!value.trim()} data-action="form-submit">
                    Next →
                </Button>
            )}
        >
            <TypewriterText
                ref={ref1}
                text="What's your name?"
                speed={skipAnimation ? 0 : 55}
                delay={skipAnimation ? 0 : 200}
                style={{ ...S.serif, fontSize: "clamp(22px, 5vw, 28px)", ...S.cream, marginBottom: "40px", lineHeight: 1.4, fontWeight: 400, display: "block" }}
            />
            <motion.div
                key={`name-input-${skipAnimation ? "skip" : "play"}`}
                initial={skipAnimation ? false : { opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: skipAnimation ? 0 : 1.8, duration: skipAnimation ? 0 : 1.0 }}
                style={{ marginBottom: "32px" }}
            >
                <Input
                    variant="minimal"
                    label="Name"
                    value={value}
                    onChange={e => setValue(e.target.value)}
                    autoFocus
                    placeholder="Your name"
                />
            </motion.div>
        </Screen>
    );
}
