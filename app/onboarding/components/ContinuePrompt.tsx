'use client';

import { motion } from "framer-motion";
import { S } from "@/lib/styles";

interface ContinuePromptProps {
    delay?: number;
    animationComplete?: boolean;
    centered?: boolean;
    isMobile?: boolean;
}

// Passive continue hint — no click handler, Enter key is handled globally
// Stays in DOM to prevent layout shift; fades out when animation completes
export function ContinuePrompt({ delay = 2.5, animationComplete = true, centered = false, isMobile = false }: ContinuePromptProps) {
    // Hide on mobile: no keyboard shortcut to advertise, animations are part of brand experience
    if (isMobile) return null;

    return (
        <motion.p
            initial={{ opacity: 0 }}
            animate={
                animationComplete
                    ? { opacity: 0 }
                    : { opacity: [0.2, 0.45, 0.2, 0.45, 0.2] }
            }
            transition={
                animationComplete
                    ? { duration: 0.4 }
                    : { delay, duration: 7, repeat: Infinity, ease: "easeInOut" }
            }
            style={{
                ...S.mono,
                fontSize: "11px",
                color: "var(--color-text-secondary)",
                letterSpacing: "0.1em",
                textTransform: "uppercase",
                padding: "16px 0",
                marginTop: "48px",
                userSelect: "none",
                pointerEvents: animationComplete ? "none" : "auto",
                ...(centered ? { textAlign: "center" as const } : {}),
            }}
            aria-hidden={animationComplete}
        >
            press enter to skip animation
        </motion.p>
    );
}
