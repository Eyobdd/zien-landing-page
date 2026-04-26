'use client';

import React, { useRef } from "react";
import { TypewriterText, TypewriterTextHandle } from "@/components/ui/TypewriterText";
import { Screen } from "@/app/onboarding/components/Screen";
import { S } from "@/lib/styles";

// ── Screen 8: The Promise ─────────────────────────────────────────────────────
export function Screen8({ registerRefs, skipAnimation, onAnimationComplete }: { registerRefs?: (refs: React.RefObject<TypewriterTextHandle | null>[]) => void; skipAnimation?: boolean; onAnimationComplete?: () => void }) {
    const ref1 = useRef<TypewriterTextHandle>(null);
    const ref2a = useRef<TypewriterTextHandle>(null);
    const ref2b = useRef<TypewriterTextHandle>(null);
    const ref3 = useRef<TypewriterTextHandle>(null);

    return (
        <Screen kind="typewriter" skipAnimation={skipAnimation} onRegisterRefs={registerRefs} continuePromptDelay={skipAnimation ? 0 : 10} onAnimationComplete={onAnimationComplete}>
            <div>
                <TypewriterText
                    ref={ref1}
                    text="When the call ends:"
                    speed={skipAnimation ? 0 : 55}
                    delay={skipAnimation ? 0 : 200}
                    style={{ ...S.serif, fontSize: "clamp(20px, 5vw, 26px)", lineHeight: 1.55, ...S.cream, marginBottom: "32px", display: "block" }}
                />
                <p style={{ ...S.serif, fontSize: "clamp(18px, 4.5vw, 22px)", lineHeight: 1.65, margin: 0, marginBottom: "16px" }}>
                    <TypewriterText
                        ref={ref2a}
                        text="You get a plan for tomorrow —"
                        speed={skipAnimation ? 0 : 55}
                        delay={skipAnimation ? 0 : 2000}
                        style={{ ...S.cream, display: "inline" }}
                    />
                    {' '}
                    <TypewriterText
                        ref={ref2b}
                        text="pulled from your own words."
                        speed={skipAnimation ? 0 : 55}
                        delay={skipAnimation ? 0 : 3795}
                        style={{ ...S.secondaryItalic, display: "inline" }}
                    />
                </p>
                <TypewriterText
                    ref={ref3}
                    text="And over time, you start seeing the patterns in how you live."
                    speed={skipAnimation ? 0 : 55}
                    delay={skipAnimation ? 0 : 6200}
                    style={{ ...S.serif, fontSize: "clamp(18px, 4.5vw, 22px)", lineHeight: 1.65, ...S.cream, display: "block" }}
                />
            </div>
        </Screen>
    );
}
