'use client';

import React, { useRef, useEffect, useState, useCallback, ReactNode } from "react";
import { motion } from "framer-motion";
import { TypewriterTextHandle } from "@/components/ui/TypewriterText";
import { ContinuePrompt } from "@/app/onboarding/components/ContinuePrompt";
import { easeCustom, fadeUp } from "@/app/onboarding/lib/screenConfig";
import { useMediaQuery } from "@/hooks/useMediaQuery";

export type ScreenKind = 'typewriter' | 'narrative' | 'form' | 'start-call';

interface ScreenProps {
    kind: ScreenKind;
    children: ReactNode;
    skipAnimation?: boolean;
    onRegisterRefs?: (refs: React.RefObject<TypewriterTextHandle | null>[]) => void;
    onAnimationComplete?: () => void;
    continuePromptDelay?: number;
    /** For form screens: render the submit button after animation completes */
    renderSubmitButton?: () => ReactNode;
    /** For form screens: whether the submit button should be disabled */
    submitDisabled?: boolean;
    /** For narrative screens: total animation duration in seconds */
    animationDuration?: number;
    /** Center the continue/skip prompt text */
    centerPrompt?: boolean;
}

// Unified Screen component that handles:
// 1. Animation state tracking
// 2. ContinuePrompt with correct text
// 3. Skip animation logic
// 4. Consistent motion variants
export function Screen({
    kind,
    children,
    skipAnimation = false,
    onRegisterRefs,
    onAnimationComplete,
    continuePromptDelay,
    renderSubmitButton,
    animationDuration,
    centerPrompt,
}: ScreenProps) {
    const [animationComplete, setAnimationComplete] = useState(skipAnimation);
    const typewriterRefs = useRef<React.RefObject<TypewriterTextHandle | null>[]>([]);
    const isMobile = useMediaQuery('(max-width: 700px)');

    // Extract TypewriterText refs from children
    useEffect(() => {
        const refs: React.RefObject<TypewriterTextHandle | null>[] = [];
        
        // Recursively find all TypewriterText refs in children
        const extractRefs = (node: ReactNode) => {
            if (!React.isValidElement(node)) return;
            
            const element = node as React.ReactElement<{ ref?: React.Ref<TypewriterTextHandle>; children?: ReactNode }>;
            if (element.props?.ref) {
                refs.push(element.props.ref as React.RefObject<TypewriterTextHandle | null>);
            }
            
            if (element.props?.children) {
                if (Array.isArray(element.props.children)) {
                    element.props.children.forEach(extractRefs);
                } else {
                    extractRefs(element.props.children);
                }
            }
        };
        
        React.Children.forEach(children, extractRefs);
        typewriterRefs.current = refs;
        onRegisterRefs?.(refs);
    }, [children, onRegisterRefs]);

    // Skip typewriter animations when skipAnimation is true
    useEffect(() => {
        if (skipAnimation) {
            typewriterRefs.current.forEach(ref => ref.current?.skip());
            setAnimationComplete(true);
        }
    }, [skipAnimation]);

    // Check for animation completion
    const checkComplete = useCallback(() => {
        if (skipAnimation) return true;
        
        const refs = typewriterRefs.current;
        if (refs.length === 0) {
            // No typewriters - animation is complete based on kind
            return kind !== 'typewriter';
        }
        return refs.every(ref => ref.current?.isComplete);
    }, [skipAnimation, kind]);

    // Monitor animation completion
    useEffect(() => {
        if (skipAnimation || animationComplete) return;

        // For narrative screens without typewriters, use time-based completion
        if (kind === 'narrative' && typewriterRefs.current.length === 0 && animationDuration) {
            const timer = setTimeout(() => {
                setAnimationComplete(true);
                onAnimationComplete?.();
            }, animationDuration * 1000);
            return () => clearTimeout(timer);
        }

        // For typewriter screens, poll for completion
        const interval = setInterval(() => {
            if (checkComplete()) {
                clearInterval(interval);
                setAnimationComplete(true);
                onAnimationComplete?.();
            }
        }, 100);

        return () => clearInterval(interval);
    }, [skipAnimation, animationComplete, checkComplete, onAnimationComplete, kind, animationDuration]);

    // Motion variants based on kind
    const motionProps = kind === 'typewriter' 
        ? { initial: skipAnimation ? false : { opacity: 1 }, exit: { opacity: 0, y: -10 }, transition: { duration: 1.2 } }
        : { ...(skipAnimation ? {} : fadeUp), transition: { duration: skipAnimation ? 0 : 1.2, ease: easeCustom } };

    const showContinuePrompt = kind === 'typewriter' || kind === 'narrative';
    const showSubmitButton = kind === 'form' && renderSubmitButton;

    return (
        <motion.div key={`${kind}-${skipAnimation ? 's' : 'p'}`} {...motionProps}>
            {children}
            
            {/* Continue prompt for typewriter/narrative screens */}
            {showContinuePrompt && (
                <ContinuePrompt 
                    delay={continuePromptDelay ?? (skipAnimation ? 0 : 2.5)} 
                    animationComplete={animationComplete}
                    centered={centerPrompt}
                    isMobile={isMobile}
                />
            )}
            
            {/* Submit button for form screens - appears after animation */}
            {showSubmitButton && (
                <motion.div
                    initial={skipAnimation ? false : { opacity: 0 }}
                    animate={{ opacity: animationComplete ? 1 : 0 }}
                    transition={{ duration: skipAnimation ? 0 : 0.5 }}
                    style={{ display: "flex", justifyContent: "flex-end", marginTop: "32px" }}
                >
                    {renderSubmitButton()}
                </motion.div>
            )}
        </motion.div>
    );
}
