'use client';

import React, { useRef } from "react";
import { TypewriterText, TypewriterTextHandle } from "@/components/ui/TypewriterText";
import { Screen } from "@/app/onboarding/components/Screen";
import { S } from "@/lib/styles";

// ── Screen 3: The Insight ──────────────────────────────────────────────────────
export function Screen3({ registerRefs, skipAnimation, onAnimationComplete }: { registerRefs?: (refs: React.RefObject<TypewriterTextHandle | null>[]) => void; skipAnimation?: boolean; onAnimationComplete?: () => void }) {
    const ref1 = useRef<TypewriterTextHandle>(null);
    const ref2 = useRef<TypewriterTextHandle>(null);
    const ref3 = useRef<TypewriterTextHandle>(null);

    return (
        <Screen kind="typewriter" skipAnimation={skipAnimation} onRegisterRefs={registerRefs} continuePromptDelay={skipAnimation ? 0 : 6.0} onAnimationComplete={onAnimationComplete}>
            <div>
                <TypewriterText
                    ref={ref1}
                    text="But what if you could?"
                    speed={skipAnimation ? 0 : 55}
                    delay={skipAnimation ? 0 : 200}
                    style={{ ...S.serif, fontSize: "clamp(20px, 5vw, 26px)", lineHeight: 1.55, ...S.cream, marginBottom: "24px", display: "block" }}
                />
                <TypewriterText
                    ref={ref2}
                    text="What if it only took five minutes?"
                    speed={skipAnimation ? 0 : 55}
                    delay={skipAnimation ? 0 : 1700}
                    style={{ ...S.serif, fontSize: "clamp(20px, 5vw, 26px)", lineHeight: 1.55, ...S.cream, marginBottom: "24px", display: "block" }}
                />
                <TypewriterText
                    ref={ref3}
                    text="What if it started today?"
                    speed={skipAnimation ? 0 : 55}
                    delay={skipAnimation ? 0 : 3800}
                    style={{ ...S.serif, fontSize: "clamp(20px, 5vw, 26px)", lineHeight: 1.55, ...S.secondaryItalic, display: "block" }}
                />
            </div>
        </Screen>
    );
}
