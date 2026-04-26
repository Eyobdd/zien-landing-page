'use client';

import React, { useRef } from "react";
import { TypewriterText, TypewriterTextHandle } from "@/components/ui/TypewriterText";
import { Screen } from "@/app/onboarding/components/Screen";
import { useOnboarding } from "@/context/OnboardingContext";
import { S } from "@/lib/styles";

// ── Screen 7: The Method ──────────────────────────────────────────────────────
export function Screen7({ registerRefs, skipAnimation, onAnimationComplete }: { registerRefs?: (refs: React.RefObject<TypewriterTextHandle | null>[]) => void; skipAnimation?: boolean; onAnimationComplete?: () => void }) {
    const { name } = useOnboarding();
    const ref1 = useRef<TypewriterTextHandle>(null);
    const ref2a = useRef<TypewriterTextHandle>(null);
    const ref2b = useRef<TypewriterTextHandle>(null);
    const ref3a = useRef<TypewriterTextHandle>(null);
    const ref3b = useRef<TypewriterTextHandle>(null);
    const ref4 = useRef<TypewriterTextHandle>(null);

    return (
        <Screen kind="typewriter" skipAnimation={skipAnimation} onRegisterRefs={registerRefs} continuePromptDelay={skipAnimation ? 0 : 8.5} onAnimationComplete={onAnimationComplete}>
            <div>
                <TypewriterText
                    ref={ref1}
                    text={`Alright, ${name || "friend"}.`}
                    speed={skipAnimation ? 0 : 55}
                    delay={skipAnimation ? 0 : 200}
                    style={{ ...S.serif, fontSize: "clamp(20px, 5vw, 26px)", lineHeight: 1.55, ...S.cream, marginBottom: "32px", display: "block" }}
                />
                <p style={{ ...S.serif, fontSize: "clamp(18px, 4.5vw, 22px)", lineHeight: 1.65, margin: 0, marginBottom: "16px" }}>
                    <TypewriterText
                        ref={ref2a}
                        text="Five questions."
                        speed={skipAnimation ? 0 : 55}
                        delay={skipAnimation ? 0 : 2500}
                        style={{ ...S.cream, display: "inline" }}
                    />
                    {' '}
                    <TypewriterText
                        ref={ref2b}
                        text="One at a time."
                        speed={skipAnimation ? 0 : 55}
                        delay={skipAnimation ? 0 : 3580}
                        style={{ ...S.secondaryItalic, display: "inline" }}
                    />
                </p>
                <p style={{ ...S.serif, fontSize: "clamp(18px, 4.5vw, 22px)", lineHeight: 1.65, margin: 0, marginBottom: "16px" }}>
                    <TypewriterText
                        ref={ref3a}
                        text="You answer fully."
                        speed={skipAnimation ? 0 : 55}
                        delay={skipAnimation ? 0 : 4550}
                        style={{ ...S.cream, display: "inline" }}
                    />
                    {' '}
                    <TypewriterText
                        ref={ref3b}
                        text="We wait."
                        speed={skipAnimation ? 0 : 55}
                        delay={skipAnimation ? 0 : 5740}
                        style={{ ...S.secondaryItalic, display: "inline" }}
                    />
                </p>
                <TypewriterText
                    ref={ref4}
                    text="Then we ask the next question."
                    speed={skipAnimation ? 0 : 55}
                    delay={skipAnimation ? 0 : 6480}
                    style={{ ...S.serif, fontSize: "clamp(18px, 4.5vw, 22px)", lineHeight: 1.65, ...S.cream, display: "block" }}
                />
            </div>
        </Screen>
    );
}
