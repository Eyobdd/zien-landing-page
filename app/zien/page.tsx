'use client';

import React, { useState, useEffect, useLayoutEffect, useRef, useCallback } from "react";
import { TodoEditDrawer } from "@/components/ui/TodoEditDrawer";

import { useRouter } from "next/navigation";
import { useOnboarding } from "@/context/OnboardingContext";
import { ZineCard } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Checkbox } from "@/components/ui/Checkbox";
import { ZienLogo } from "@/components/ZienLogo";
import { TypewriterText, TypewriterTextHandle } from "@/components/ui/TypewriterText";
import { AuthGuard } from "@/components/AuthGuard";
import { FileText, CheckCircle, Home } from "lucide-react";
import { S } from "@/lib/styles";
import { FoldStampAnimation } from "@/components/FoldStampAnimation";
import { getMockEntries } from "@/lib/mockData";

// Timing constants
const TYPEWRITER_SPEED = 45; // ms per character
const BEAT_DELAY = 800; // delay between beats
const INITIAL_DELAY = 600;
const SLIDE_DELAY = 1200; // pause after last beat before slide
const SLIDE_DURATION = 1000; // ms for the slide transition
const REVEAL_DELAY = 400; // pause after slide before cards/CTAs/lockup fade in

// Narrative beats with typewriter animation
const NARRATIVE_BEATS = [
    { text: "Your check-ins are saved.", style: { ...S.serif, fontSize: "18px", ...S.cream, lineHeight: 1.7 } },
    { text: "Over time, they become a record —", style: { ...S.serif, fontSize: "16px", ...S.secondary, lineHeight: 1.7, fontStyle: "italic" as const } },
    { text: "your own publication of what you actually lived.", style: { ...S.serif, fontSize: "18px", ...S.cream, lineHeight: 1.7, fontWeight: 500 } },
    { text: "A zine.", style: { ...S.serif, fontSize: "22px", ...S.cream, lineHeight: 1.5, fontStyle: "italic" as const } },
    { text: "Your Zien.", style: { ...S.serif, fontSize: "22px", ...S.sage, lineHeight: 1.5 } },
];

// Pre-calculate cumulative delays for sequential typewriter animation
// Each beat starts after the previous one completes + BEAT_DELAY
const BEAT_DELAYS = (() => {
    const delays: number[] = [];
    let cumulativeDelay = INITIAL_DELAY;
    for (let i = 0; i < NARRATIVE_BEATS.length; i++) {
        delays.push(cumulativeDelay);
        // Add time for current beat's characters + gap before next beat
        cumulativeDelay += NARRATIVE_BEATS[i].text.length * TYPEWRITER_SPEED + BEAT_DELAY;
    }
    return delays;
})();

const HAS_SEEN_KEY = "zien_hub_seen";

type Phase = "center" | "sliding" | "final";

function useIsMobile(breakpoint = 700) {
    const [isMobile, setIsMobile] = useState(false);
    useEffect(() => {
        const mql = window.matchMedia(`(max-width: ${breakpoint}px)`);
        setIsMobile(mql.matches);
        const handler = (e: MediaQueryListEvent) => setIsMobile(e.matches);
        mql.addEventListener("change", handler);
        return () => mql.removeEventListener("change", handler);
    }, [breakpoint]);
    return isMobile;
}

function LogoLockup() {
    return (
        <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
            <ZienLogo size={48} style={S.cream} />
            <div>
                <div style={{ ...S.serifDisplay, fontSize: "20px", ...S.cream, lineHeight: 1.2 }}>
                    zien
                </div>
                <div style={{ ...S.mono, fontSize: "9px", ...S.secondary, letterSpacing: "0.05em", lineHeight: 1.4, marginTop: "2px" }}>
                    daily clarity,<br />one call away
                </div>
            </div>
        </div>
    );
}

export default function ZienHubPage() {
    const router = useRouter();
    const { transcript, todoItems, toggleTodo, setTodoItems } = useOnboarding();
    const [showTodoEdit, setShowTodoEdit] = useState(false);
    const isMobile = useIsMobile();

    const [mounted, setMounted] = useState(false);
    const [phase, setPhase] = useState<Phase>("center");
    const [showExtras, setShowExtras] = useState(false);
    const [skipAnimation, setSkipAnimation] = useState(false);
    const [showFoldAnimation, setShowFoldAnimation] = useState(false);

    // Get today's rating from mock data for the fold animation
    const todayDate = (() => {
        const d = new Date();
        return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    })();
    const todayRating = (() => {
        const d = new Date();
        const entries = getMockEntries(d.getFullYear(), d.getMonth());
        const entry = entries.find(e => e.date === todayDate);
        return (entry?.hasEntry ? entry.rating : 1) as -2 | -1 | 0 | 1 | 2;
    })();

    // Track typewriter refs for completion detection
    const typewriterRefs = useRef<React.RefObject<TypewriterTextHandle | null>[]>([]);
    const containerRef = useRef<HTMLDivElement>(null);
    const narrativeRef = useRef<HTMLDivElement>(null);
    // Hidden anchor sits outside the transformed container at the narrative's natural position
    const anchorRef = useRef<HTMLDivElement>(null);

    // Transform offset to center the narrative in the viewport
    const [centerTransform, setCenterTransform] = useState({ x: 0, y: 0 });

    // Continuously recalculate center during "center" phase.
    // anchorRef is never transformed so it gives a stable natural-position reference.
    // narrativeRef (inside the transformed container) tells us the actual content height.
    useEffect(() => {
        if (!mounted || phase !== "center") return;
        const anchor = anchorRef.current;
        const narrative = narrativeRef.current;
        if (!anchor || !narrative) return;

        const calculate = () => {
            // anchor gives the untransformed top-left of the narrative slot
            const aRect = anchor.getBoundingClientRect();
            // narrative gives the actual content height (may grow as typewriter fills in)
            const nRect = narrative.getBoundingClientRect();

            const vw = window.innerWidth;
            const vh = window.innerHeight;

            // Natural center of the narrative content (anchor position + half the content size)
            const naturalCenterX = aRect.left + nRect.width / 2;
            const naturalCenterY = aRect.top + nRect.height / 2;

            const x = Math.round((vw / 2) - naturalCenterX);
            const y = Math.round((vh / 2) - naturalCenterY);

            setCenterTransform(prev => {
                if (prev.x === x && prev.y === y) return prev;
                return { x, y };
            });
        };

        calculate();
        const interval = setInterval(calculate, 120);
        window.addEventListener("resize", calculate);
        return () => {
            clearInterval(interval);
            window.removeEventListener("resize", calculate);
        };
    }, [mounted, phase]);

    // Initialize typewriter refs
    useEffect(() => {
        typewriterRefs.current = NARRATIVE_BEATS.map(() => React.createRef<TypewriterTextHandle>());
    }, []);

    // Hydration-safe: read sessionStorage only after mount
    useEffect(() => {
        const hasSeen = sessionStorage.getItem(HAS_SEEN_KEY) === "true";
        if (hasSeen) {
            setPhase("final");
            setShowExtras(true);
            setSkipAnimation(true);
        }
        setMounted(true);
    }, []);

    // Check if all typewriters are complete
    const checkAllComplete = useCallback(() => {
        return typewriterRefs.current.every(ref => ref.current?.isComplete);
    }, []);

    // Handle animation completion and slide
    useEffect(() => {
        if (!mounted || phase !== "center" || skipAnimation) return;

        const checkInterval = setInterval(() => {
            if (checkAllComplete()) {
                clearInterval(checkInterval);
                // Start slide after delay
                setTimeout(() => setPhase("sliding"), SLIDE_DELAY);
            }
        }, 100);

        return () => clearInterval(checkInterval);
    }, [mounted, phase, skipAnimation, checkAllComplete]);

    // Handle slide completion
    useEffect(() => {
        if (phase !== "sliding") return;

        const timer = setTimeout(() => {
            setPhase("final");
            setShowExtras(true);
            sessionStorage.setItem(HAS_SEEN_KEY, "true");
        }, SLIDE_DURATION + REVEAL_DELAY);

        return () => clearTimeout(timer);
    }, [phase]);

    const firstEntry = transcript?.[0];
    const previewAnswer = firstEntry?.answer
        ? (firstEntry.answer.length > 120 ? firstEntry.answer.slice(0, 117) + "…" : firstEntry.answer)
        : "No reflection found.";

    const handlePilotClick = () => {
        window.open("https://forms.google.com/PLACEHOLDER_PILOT_FORM", "_blank");
    };

    const handleShareClick = () => {
        if (navigator.share) {
            navigator.share({
                title: "Zien",
                text: "I just tried Zien — a 5-minute call that turns your thoughts into tomorrow's plan.",
                url: "https://zien.app"
            }).catch(() => {
                // User cancelled the share dialog — no action needed
            });
        } else {
            navigator.clipboard.writeText("https://zien.app");
            alert("Link copied to clipboard");
        }
    };

    // Skip animation on click/Enter
    const handleSkip = useCallback(() => {
        if (phase === "center" && !skipAnimation) {
            typewriterRefs.current.forEach(ref => ref.current?.skip());
            setSkipAnimation(true);
            setTimeout(() => setPhase("sliding"), 100);
        }
    }, [phase, skipAnimation]);

    // Global Enter handler for skip
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === "Enter" && phase === "center" && !skipAnimation) {
                e.preventDefault();
                handleSkip();
            }
        };
        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
    }, [phase, skipAnimation, handleSkip]);

    // Lock scroll on html + body during animation phases to prevent scrollbar
    // useLayoutEffect fires before paint, preventing any scrollbar flash
    useLayoutEffect(() => {
        const html = document.documentElement;
        if (phase === "center" || phase === "sliding") {
            html.setAttribute("data-scroll-lock", "true");
        } else {
            html.removeAttribute("data-scroll-lock");
        }
        return () => { html.removeAttribute("data-scroll-lock"); };
    }, [phase]);

    const isCentered = phase === "center";
    const ease = "cubic-bezier(0.25, 0.46, 0.45, 0.94)";

    return (
        <AuthGuard requireAuth>
        <div style={{
            ...(phase === "final"
                ? { minHeight: "100dvh", overflow: "visible" }
                : { position: "fixed" as const, top: 0, left: 0, right: 0, bottom: 0, overflow: "hidden", zIndex: 1 }),
            backgroundColor: "var(--color-bg)",
            width: "100%",
            maxWidth: "960px",
            margin: "0 auto",
            padding: isMobile ? "32px 16px 80px 16px" : "64px 24px 120px 24px",
            opacity: showFoldAnimation ? 0 : 1,
            transition: "opacity 0.4s ease",
            pointerEvents: showFoldAnimation ? "none" as const : "auto" as const,
        }}>
            {/* Two-column wrapper — always flex to avoid layout reflow during glide */}
            <div style={{
                display: isMobile ? "block" : "flex",
                gap: "56px",
                alignItems: "flex-start",
                width: "100%",
                position: "relative",
            }}>
                {/* Hidden anchor: same width as container, zero height, never transformed.
                    Gives a stable reference for the narrative's natural position. */}
                <div
                    ref={anchorRef}
                    aria-hidden
                    style={{
                        width: isMobile ? "100%" : "45%",
                        maxWidth: isMobile ? "520px" : "400px",
                        height: 0,
                        overflow: "hidden",
                        position: "absolute",
                        pointerEvents: "none",
                    }}
                />
                {/* Left column: narrative text + CTAs + lockup */}
                <div
                    ref={containerRef}
                    style={{
                        width: isMobile ? "100%" : "45%",
                        maxWidth: isMobile ? "520px" : "400px",
                        flexShrink: 0,
                        // Center → top-left glide driven purely by transform
                        transform: isCentered
                            ? `translate(${centerTransform.x}px, ${centerTransform.y}px)`
                            : "translate(0, 0)",
                        transition: isCentered
                            ? "none"
                            : `transform ${SLIDE_DURATION}ms ${ease}`,
                    }}
                    onClick={handleSkip}
                >
                    {/* Narrative beats with typewriter */}
                    <div
                        ref={narrativeRef}
                        style={{
                            display: "flex",
                            flexDirection: "column",
                            gap: "16px",
                            textAlign: isCentered ? "center" : "left",
                            transition: `text-align 0s linear ${isCentered ? "0s" : `${SLIDE_DURATION}ms`}`,
                            cursor: isCentered && !skipAnimation ? "pointer" : "default",
                        }}
                    >
                        {NARRATIVE_BEATS.map((beat, i) => (
                            <TypewriterText
                                key={`beat-${i}`}
                                ref={typewriterRefs.current[i]}
                                text={beat.text}
                                speed={skipAnimation ? 0 : TYPEWRITER_SPEED}
                                delay={skipAnimation ? 0 : BEAT_DELAYS[i]}
                                style={{ ...beat.style, margin: 0 }}
                            />
                        ))}
                    </div>

                    {/* Skip hint during animation */}
                    {isCentered && !skipAnimation && (
                        <p style={{
                            ...S.mono,
                            fontSize: "11px",
                            color: "var(--color-text-secondary)",
                            letterSpacing: "0.1em",
                            textTransform: "uppercase",
                            marginTop: "48px",
                            opacity: 0.5,
                            textAlign: "center",
                        }}>
                            click or press enter to skip
                        </p>
                    )}

                    {/* CTAs — on desktop, render here (inside left column) */}
                    {!isMobile && (
                        <div style={{
                            marginTop: showExtras ? "40px" : 0,
                            display: "flex",
                            flexDirection: "column",
                            gap: "12px",
                            opacity: showExtras ? 1 : 0,
                            transition: `opacity 0.8s ${ease}`,
                            pointerEvents: showExtras ? "auto" : "none",
                            ...(!showExtras ? { height: 0, overflow: "hidden", visibility: "hidden" as const } : {}),
                        }}>
                            <Button variant="primary" size="lg" fullWidth onClick={handlePilotClick} style={{ padding: "18px" }}>
                                I want to be part of the 10 person pilot
                            </Button>
                            <Button variant="ghost" size="lg" fullWidth onClick={handleShareClick}>
                                Share this experience
                            </Button>
                        </div>
                    )}

                    {/* Logo lockup — on desktop, render here */}
                    {!isMobile && (
                        <div style={{
                            marginTop: showExtras ? "48px" : 0,
                            paddingTop: showExtras ? "32px" : 0,
                            borderTop: showExtras ? "1px solid var(--color-border-subtle)" : "1px solid transparent",
                            opacity: showExtras ? 1 : 0,
                            transition: `opacity 1s ${ease} 0.15s, border-color 1s ${ease} 0.15s`,
                            ...(!showExtras ? { height: 0, overflow: "hidden", visibility: "hidden" as const } : {}),
                        }}>
                            <LogoLockup />
                        </div>
                    )}
                </div>

                {/* Right column: transcript + todo cards — collapsed until showExtras to prevent scrollbar */}
                <div style={{
                    flex: 1,
                    minWidth: 0,
                    display: "flex",
                    flexDirection: "column",
                    gap: "32px",
                    marginTop: isMobile ? "48px" : "0",
                    opacity: showExtras ? 1 : 0,
                    pointerEvents: showExtras ? "auto" : "none",
                    transition: `opacity 0.8s ${ease} 0.1s`,
                    ...(!showExtras ? { height: 0, overflow: "hidden", visibility: "hidden" as const } : {}),
                }}>
                    {/* Transcript Preview Card */}
                    <ZineCard onClick={() => { try { sessionStorage.setItem('zien_transcript_referrer', '/zien'); } catch { /* */ } router.push("/zien/transcript"); }}>
                        <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "20px" }}>
                            <FileText size={14} style={S.muted} />
                            <span style={{ ...S.mono, fontSize: "9px", ...S.secondary, textTransform: "uppercase", letterSpacing: "0.1em" }}>
                                Your Transcript
                            </span>
                        </div>
                        <h3 style={{ ...S.serif, fontSize: "16px", ...S.cream, marginBottom: "12px", fontStyle: "italic" }}>
                            &ldquo;{firstEntry?.question}&rdquo;
                        </h3>
                        <p style={{ ...S.sans, fontSize: "13px", ...S.secondary, lineHeight: "1.6", marginBottom: "24px" }}>
                            {previewAnswer}
                        </p>
                        <div style={{ display: "flex", alignItems: "center", gap: "4px" }}>
                            <span style={{ ...S.mono, fontSize: "9px", ...S.sage }}>Tap to read full transcript</span>
                            <span style={{ ...S.sage }}>&darr;</span>
                        </div>
                    </ZineCard>

                    {/* Todo List Card */}
                    <ZineCard bgColor="var(--color-surface-raised)">
                        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "24px" }}>
                            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                                <CheckCircle size={14} style={S.muted} />
                                <span style={{ ...S.mono, fontSize: "9px", ...S.secondary, textTransform: "uppercase", letterSpacing: "0.1em" }}>
                                    Your To-Do List
                                </span>
                            </div>
                            <button
                                onClick={() => setShowTodoEdit(true)}
                                style={{ ...S.mono, fontSize: "10px", color: "var(--color-sage)", background: "none", border: "none", cursor: "pointer", padding: "4px 0" }}
                            >
                                edit
                            </button>
                        </div>
                        <div style={{ display: "flex", flexDirection: "column", gap: "4px", marginBottom: "24px" }}>
                            {todoItems?.map(item => (
                                <Checkbox
                                    key={item.id}
                                    id={item.id}
                                    label={item.text}
                                    checked={item.completed}
                                    onChange={() => toggleTodo(item.id)}
                                />
                            ))}
                            {(!todoItems || todoItems.length === 0) && (
                                <p style={{ ...S.sans, fontSize: "13px", ...S.muted }}>No tasks extracted today.</p>
                            )}
                        </div>
                        <div style={{ display: "flex", gap: "12px" }}>
                            <Button variant="ghost" size="sm" onClick={() => console.log('Texting todos...')}>
                                <span style={{ ...S.mono, fontSize: "10px", textTransform: "lowercase" }}>text this to me</span>
                            </Button>
                            <Button variant="ghost" size="sm" onClick={handleShareClick}>
                                <span style={{ ...S.mono, fontSize: "10px", textTransform: "lowercase" }}>share</span>
                            </Button>
                        </div>
                    </ZineCard>
                </div>

                {/* Mobile only: CTAs + lockup rendered after cards */}
                {isMobile && (
                    <>
                        <div style={{
                            marginTop: showExtras ? "40px" : 0,
                            display: "flex",
                            flexDirection: "column",
                            gap: "12px",
                            opacity: showExtras ? 1 : 0,
                            transition: `opacity 0.8s ${ease}`,
                            pointerEvents: showExtras ? "auto" : "none",
                            ...(!showExtras ? { height: 0, overflow: "hidden", visibility: "hidden" as const } : {}),
                        }}>
                            <Button variant="primary" size="lg" fullWidth onClick={handlePilotClick} style={{ padding: "18px" }}>
                                I want to be part of the 10 person pilot
                            </Button>
                            <Button variant="ghost" size="lg" fullWidth onClick={handleShareClick}>
                                Share this experience
                            </Button>
                        </div>

                        <div style={{
                            marginTop: showExtras ? "48px" : 0,
                            paddingTop: showExtras ? "32px" : 0,
                            borderTop: showExtras ? "1px solid var(--color-border-subtle)" : "1px solid transparent",
                            opacity: showExtras ? 1 : 0,
                            transition: `opacity 1s ${ease} 0.15s, border-color 1s ${ease} 0.15s`,
                            ...(!showExtras ? { height: 0, overflow: "hidden", visibility: "hidden" as const } : {}),
                        }}>
                            <LogoLockup />
                        </div>
                    </>
                )}
            </div>

            {/* Desktop: "Home →" button in right margin, vertically centered */}
            {!isMobile && showExtras && (
                <button
                    onClick={() => setShowFoldAnimation(true)}
                    style={{
                        position: "fixed",
                        right: "max(24px, calc((100vw - 960px) / 2 - 80px))",
                        top: "50%",
                        transform: "translateY(-50%)",
                        ...S.mono,
                        fontSize: "11px",
                        color: "var(--color-text-secondary)",
                        letterSpacing: "0.1em",
                        textTransform: "uppercase",
                        background: "none",
                        border: "none",
                        cursor: "pointer",
                        padding: "12px 8px",
                        minWidth: "44px",
                        minHeight: "44px",
                        display: "flex",
                        alignItems: "center",
                        zIndex: 40,
                        opacity: showExtras ? 1 : 0,
                        transition: "opacity 0.5s ease, color 0.2s ease",
                    }}
                    onMouseEnter={e => (e.currentTarget.style.color = "var(--color-cream)")}
                    onMouseLeave={e => (e.currentTarget.style.color = "var(--color-text-secondary)")}
                >
                    Home →
                </button>
            )}

            {/* Mobile: Sticky bottom bar with Home button */}
            {isMobile && showExtras && (
                <div
                    style={{
                        position: "fixed",
                        bottom: 0,
                        left: 0,
                        right: 0,
                        display: "flex",
                        justifyContent: "center",
                        padding: "12px 16px max(env(safe-area-inset-bottom, 12px), 12px)",
                        background: "linear-gradient(transparent, var(--color-bg) 40%)",
                        zIndex: 40,
                        animation: "slideUpBar 0.4s ease forwards",
                    }}
                >
                    <button
                        onClick={() => setShowFoldAnimation(true)}
                        style={{
                            ...S.mono,
                            fontSize: "11px",
                            color: "var(--color-text-secondary)",
                            letterSpacing: "0.1em",
                            textTransform: "uppercase",
                            background: "rgba(20, 20, 20, 0.6)",
                            backdropFilter: "blur(16px)",
                            WebkitBackdropFilter: "blur(16px)",
                            border: "1px solid rgba(232, 216, 213, 0.08)",
                            borderRadius: "999px",
                            cursor: "pointer",
                            padding: "10px 24px",
                            display: "flex",
                            alignItems: "center",
                            gap: "8px",
                        }}
                    >
                        <Home size={14} />
                        <span>Home</span>
                    </button>
                </div>
            )}
        </div>

            {/* Todo edit drawer */}
            <TodoEditDrawer
                isOpen={showTodoEdit}
                items={todoItems ?? []}
                onSave={(items) => setTodoItems(items)}
                onClose={() => setShowTodoEdit(false)}
            />

            {/* Fold+Stamp animation overlay */}
            {showFoldAnimation && (
                <FoldStampAnimation
                    rating={todayRating}
                    date={todayDate}
                    isMobile={isMobile}
                    startDelay={450}
                    onComplete={() => {
                        try { sessionStorage.setItem("zien_fold_landing", "true"); } catch { /* */ }
                        router.push("/home");
                    }}
                />
            )}
        </AuthGuard>
    );
}
