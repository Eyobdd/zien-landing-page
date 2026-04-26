'use client';

import React, { useRef } from "react";
import { TypewriterText, TypewriterTextHandle } from "@/components/ui/TypewriterText";
import { Screen } from "@/app/onboarding/components/Screen";
import { S } from "@/lib/styles";

// ── Screen 2: The Empathy ─────────────────────────────────────────────────────
export function Screen2({ registerRefs, skipAnimation, onAnimationComplete }: { registerRefs?: (refs: React.RefObject<TypewriterTextHandle | null>[]) => void; skipAnimation?: boolean; onAnimationComplete?: () => void }) {
    const ref1 = useRef<TypewriterTextHandle>(null);
    const ref2 = useRef<TypewriterTextHandle>(null);

    return (
        <Screen kind="typewriter" skipAnimation={skipAnimation} onRegisterRefs={registerRefs} continuePromptDelay={skipAnimation ? 0 : 5.5} onAnimationComplete={onAnimationComplete}>
            <div>
                <TypewriterText
                    ref={ref1}
                    text="You already know what to do."
                    speed={skipAnimation ? 0 : 55}
                    delay={skipAnimation ? 0 : 200}
                    style={{ ...S.serif, fontSize: "clamp(20px, 5vw, 26px)", lineHeight: 1.55, ...S.cream, fontWeight: 500, marginBottom: "16px", display: "block" }}
                />
                <TypewriterText
                    ref={ref2}
                    text="The hard part is keeping it in sight."
                    speed={skipAnimation ? 0 : 55}
                    delay={skipAnimation ? 0 : 2800}
                    style={{ ...S.serif, fontSize: "clamp(20px, 5vw, 26px)", lineHeight: 1.55, ...S.secondaryItalic, display: "block" }}
                />
            </div>
        </Screen>
    );
}
