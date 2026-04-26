'use client';

import { motion } from "framer-motion";
import { ZienLogo } from "@/components/ZienLogo";
import { Screen } from "@/app/onboarding/components/Screen";
import { S } from "@/lib/styles";
import { easeCustom } from "@/app/onboarding/lib/screenConfig";
import { useMediaQuery } from "@/hooks/useMediaQuery";

// ── Screen 4: The Identity ────────────────────────────────────────────────────
export function Screen4({ skipAnimation, onAnimationComplete }: { skipAnimation?: boolean; onAnimationComplete?: () => void }) {
    const isMobile = useMediaQuery('(max-width: 700px)');
    return (
        <Screen kind="narrative" skipAnimation={skipAnimation} continuePromptDelay={skipAnimation ? 0 : 9} animationDuration={9} onAnimationComplete={onAnimationComplete} centerPrompt>
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center", gap: isMobile ? "20px" : "32px" }}>
                {/* Beat 1: Logo + headline — serif, --text-3xl */}
                <motion.div
                    key={`identity-hero-${skipAnimation ? 'skip' : 'play'}`}
                    initial={skipAnimation ? false : { opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: skipAnimation ? 0 : 1.2, ease: easeCustom }}
                    style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "24px" }}
                >
                    <ZienLogo size={isMobile ? 56 : 80} style={S.cream} />
                    <h1 style={{ ...S.serif, fontSize: isMobile ? "26px" : "32px", fontWeight: 400, ...S.cream, margin: 0, letterSpacing: "-0.02em" }}>
                        We are Zien.
                    </h1>
                </motion.div>

                {/* Beat 2: Etymology — sans, --text-md */}
                <motion.p
                    key={`identity-etymology-${skipAnimation ? 'skip' : 'play'}`}
                    initial={skipAnimation ? false : { opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: skipAnimation ? 0 : 2.5, duration: skipAnimation ? 0 : 1.2 }}
                    style={{ ...S.sans, fontSize: "13px", ...S.secondary, margin: 0, lineHeight: 1.9 }}
                >
                    In Dutch, <em>zien</em> is the verb &ldquo;to see.&rdquo;
                </motion.p>

                {/* Beat 3: Mission — sans, --text-md */}
                <motion.p
                    key={`identity-mission-${skipAnimation ? 'skip' : 'play'}`}
                    initial={skipAnimation ? false : { opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: skipAnimation ? 0 : 5, duration: skipAnimation ? 0 : 1.2 }}
                    style={{ ...S.sans, fontSize: "13px", ...S.cream, margin: 0, lineHeight: 1.9 }}
                >
                    We help you <em>zien</em> your days — <span style={S.sage}>chronicled, clear, and actionable</span>.
                </motion.p>

                {/* Beat 4: How it works — sans, --text-md */}
                <motion.p
                    key={`identity-how-${skipAnimation ? 'skip' : 'play'}`}
                    initial={skipAnimation ? false : { opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: skipAnimation ? 0 : 7.5, duration: skipAnimation ? 0 : 1.2 }}
                    style={{ ...S.sans, fontSize: "13px", ...S.cream, margin: 0, lineHeight: 1.9 }}
                >
                    We call. You speak. We listen.<br />
                    Then we turn your words into tomorrow&apos;s plan.
                </motion.p>
            </div>
        </Screen>
    );
}
