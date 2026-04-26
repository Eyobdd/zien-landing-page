'use client';

import React, { useRef } from "react";
import { TypewriterText, TypewriterTextHandle } from "@/components/ui/TypewriterText";
import { Screen } from "@/app/onboarding/components/Screen";
import { S } from "@/lib/styles";

// ── Screen 1: The Hook ────────────────────────────────────────────────────────
export function Screen1({ registerRefs, skipAnimation, onAnimationComplete }: { registerRefs?: (refs: React.RefObject<TypewriterTextHandle | null>[]) => void; skipAnimation?: boolean; onAnimationComplete?: () => void }) {
    const ref1 = useRef<TypewriterTextHandle>(null);
    const ref2 = useRef<TypewriterTextHandle>(null);

    return (
        <Screen kind="typewriter" skipAnimation={skipAnimation} onRegisterRefs={registerRefs} continuePromptDelay={skipAnimation ? 0 : 6.5} onAnimationComplete={onAnimationComplete}>
            <div>
                <TypewriterText
                    ref={ref1}
                    text="Most people lose sight of the life they want,"
                    speed={skipAnimation ? 0 : 55}
                    delay={skipAnimation ? 0 : 200}
                    style={{ ...S.serif, fontSize: "clamp(20px, 5vw, 26px)", lineHeight: 1.55, ...S.cream, marginBottom: "16px", display: "block" }}
                />
                <TypewriterText
                    ref={ref2}
                    text="because the day's details take over."
                    speed={skipAnimation ? 0 : 55}
                    delay={skipAnimation ? 0 : 4000}
                    style={{ ...S.serif, fontSize: "clamp(20px, 5vw, 26px)", lineHeight: 1.55, ...S.cream, display: "block" }}
                />
            </div>
        </Screen>
    );
}
