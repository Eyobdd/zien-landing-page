'use client';

import React, { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useRouter } from "next/navigation";
import { AnimatedLogo } from "@/components/AnimatedLogo";
import { useOnboarding } from "@/context/OnboardingContext";
import { useProcessing } from "@/hooks/useProcessing";
import { markCallComplete } from "@/lib/data/calls";
import { setTodos } from "@/lib/data/reflections";
import { S } from "@/lib/styles";

// ── Three-phase signal harness ────────────────────────────────────────────────
// Future: replace with real webhook/polling for call pickup + completion.
// Timing: 2s (initiated) → 5s (underway) → 3s (processing) = 10s total.
type CallPhase = "initiating" | "calling" | "processing";

function useCallPhase(): CallPhase {
    const [phase, setPhase] = useState<CallPhase>("initiating");

    useEffect(() => {
        // TODO: Replace with real event signals
        const t1 = setTimeout(() => setPhase("calling"), 2000);
        const t2 = setTimeout(() => setPhase("processing"), 7000); // 2s + 5s
        return () => { clearTimeout(t1); clearTimeout(t2); };
    }, []);

    return phase;
}

const phaseMessages: Record<CallPhase, string> = {
    initiating: "Your call has been initiated\u2026",
    calling: "Your call is underway\u2026",
    processing: "Turning your words into a plan\u2026",
};

export default function ProcessingPage() {
    const router = useRouter();
    const { setTranscript, setTodoItems } = useOnboarding();
    const { fetchResults } = useProcessing();
    const phase = useCallPhase();
    const [resultsReady, setResultsReady] = useState(false);
    const [fetchError, setFetchError] = useState(false);
    const [retryCount, setRetryCount] = useState(0);

    // Fetch results in background immediately
    useEffect(() => {
        let cancelled = false;
        const load = async () => {
            try {
                setFetchError(false);
                const results = await fetchResults();
                if (cancelled) return;
                setTranscript(results.transcript);
                setTodoItems(results.todoItems);
                setResultsReady(true);

                // Mark today's reflection as complete and persist todos for /home
                const d = new Date();
                const todayKey = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
                await markCallComplete(todayKey);
                if (results.todoItems?.length) {
                    await setTodos(todayKey, results.todoItems);
                }
            } catch {
                if (!cancelled) setFetchError(true);
            }
        };
        load();
        return () => { cancelled = true; };
    }, [fetchResults, setTranscript, setTodoItems, retryCount]);

    // Navigate once processing phase is reached and results are ready
    useEffect(() => {
        if (phase === "processing" && resultsReady) {
            let destination = "/zien";
            try {
                const ref = sessionStorage.getItem('zien_processing_referrer');
                if (ref) {
                    destination = ref;
                    sessionStorage.removeItem('zien_processing_referrer');
                }
                // When returning to /home, signal that the fold animation should play
                if (destination === "/home") {
                    sessionStorage.setItem("zien_fold_pending", "true");
                }
            } catch { /* unavailable */ }
            const timer = setTimeout(() => router.push(destination), 3000);
            return () => clearTimeout(timer);
        }
    }, [phase, resultsReady, router]);

    return (
        <div style={{
            height: "100dvh",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            padding: "24px",
            backgroundColor: "var(--color-bg)",
            textAlign: "center"
        }}>
            {/* Animated Zien logo — wobble + sage fill pulse + blink */}
            <div style={{ marginBottom: "48px" }}>
                <AnimatedLogo size={100} />
            </div>

            {/* Three-phase warm message — crossfade between phases */}
            <AnimatePresence mode="wait">
                <motion.p
                    key={fetchError ? "error" : phase}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 1.2 }}
                    className={fetchError ? undefined : "animate-text-breathe"}
                    style={{
                        ...S.serif,
                        fontSize: fetchError ? "16px" : "20px",
                        ...S.cream,
                        margin: 0,
                        lineHeight: 1.5,
                    }}
                >
                    {fetchError ? "Something went wrong." : phaseMessages[phase]}
                </motion.p>
            </AnimatePresence>

            {fetchError && (
                <button
                    onClick={() => setRetryCount(c => c + 1)}
                    style={{
                        ...S.mono,
                        fontSize: "11px",
                        color: "var(--color-sage)",
                        background: "none",
                        border: "1px solid var(--color-sage)",
                        borderRadius: "999px",
                        padding: "10px 24px",
                        cursor: "pointer",
                        marginTop: "24px",
                        letterSpacing: "0.05em",
                        textTransform: "uppercase",
                    }}
                >
                    Try again
                </button>
            )}
        </div>
    );
}
