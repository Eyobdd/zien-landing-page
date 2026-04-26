'use client';

import React, { useState, useEffect, useRef, useCallback } from "react";

// ═══════════════════════════════════════════════════════
// TYPES & CONSTANTS
// ═══════════════════════════════════════════════════════

type Rating = -2 | -1 | 0 | 1 | 2;

interface FoldStampAnimationProps {
    rating: Rating;
    date: string;       // "2026-03-06"
    isMobile: boolean;
    startDelay?: number; // ms to wait before starting fold animation (for crossfade)
    onComplete: () => void;
}

const TOKENS = {
    bg: "#111111",
    surface: "#1a1a1a",
    cream: "#e8d8d5",
    creamDim: "rgba(232,216,213,0.5)",
    creamFaint: "rgba(232,216,213,0.15)",
    sage: "#7d9181",
};

const RATING_CONFIG: Record<string, { color: string; arrow: string }> = {
    "-2": { color: "#252525", arrow: "down" },
    "-1": { color: "#353535", arrow: "downRight" },
    "0":  { color: "#454545", arrow: "right" },
    "1":  { color: "#4a5c4e", arrow: "upRight" },
    "2":  { color: "#3d4a40", arrow: "up" },
};

// ═══════════════════════════════════════════════════════
// MATH HELPERS
// ═══════════════════════════════════════════════════════

const lerp = (a: number, b: number, t: number) => a + (b - a) * Math.min(1, Math.max(0, t));
const ease = (t: number) => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const clamp01 = (t: number) => Math.min(1, Math.max(0, t));
const rangeT = (el: number, s: number, e: number) => clamp01((el - s) / (e - s));
const springBounce = (t: number) => {
    if (t >= 1) return 1;
    return 1 - Math.cos(t * Math.PI * 3) * Math.pow(1 - t, 1.5) * 0.35;
};

// ═══════════════════════════════════════════════════════
// HAND-DRAWN ARROW SVGs
// ═══════════════════════════════════════════════════════

function DrawArrow({ type, size, color = TOKENS.cream, opacity = 1 }: { type: string; size: number; color?: string; opacity?: number }) {
    const arrows: Record<string, React.ReactNode> = {
        up: (
            <svg width={size} height={size} viewBox="0 0 48 48" fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ opacity }}>
                <path d="M24 38 C23.5 34,24.5 28,24 20 C23.8 16,24.2 12,24 10" />
                <path d="M17 18 C19 15,22 12,24 10 C26 12,29 15,31 18" />
            </svg>
        ),
        upRight: (
            <svg width={size} height={size} viewBox="0 0 48 48" fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ opacity }}>
                <path d="M14 34 C20 29,26 23,34 15" />
                <path d="M25 14 L34 15 L33 24" />
            </svg>
        ),
        right: (
            <svg width={size} height={size} viewBox="0 0 48 48" fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" style={{ opacity }}>
                <path d="M10 24 C16 23.5,22 24.5,28 24 C34 23.5,38 24.2,38 24" />
            </svg>
        ),
        downRight: (
            <svg width={size} height={size} viewBox="0 0 48 48" fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ opacity }}>
                <path d="M14 14 C20 19,26 25,34 33" />
                <path d="M25 34 L34 33 L33 24" />
            </svg>
        ),
        down: (
            <svg width={size} height={size} viewBox="0 0 48 48" fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ opacity }}>
                <path d="M24 10 C24.5 14,23.5 20,24 28 C24.2 32,23.8 36,24 38" />
                <path d="M17 30 C19 33,22 36,24 38 C26 36,29 33,31 30" />
            </svg>
        ),
    };
    return <>{arrows[type] || arrows.right}</>;
}

// ═══════════════════════════════════════════════════════
// TRANSCRIPT CONTENT (abstract lines)
// ═══════════════════════════════════════════════════════

function TranscriptContent({ w, h, isMobile, fadeIn = 1 }: { w: number; h: number; isMobile: boolean; fadeIn: number }) {
    const pad = isMobile ? 12 : 18;
    const innerW = w - pad * 2;

    const items = [
        { type: "label", y: 14, w: 0.28, h: 1.5 },
        { type: "prompt", y: 24, w: 0.75, h: 3.5 },
        { type: "body", y: 38, w: 0.94, h: 2 },
        { type: "body", y: 47, w: 0.88, h: 2 },
        { type: "body", y: 56, w: 0.72, h: 2 },
        { type: "body", y: 65, w: 0.45, h: 2 },
        { type: "label", y: 82, w: 0.28, h: 1.5 },
        { type: "prompt", y: 92, w: 0.65, h: 3.5 },
        { type: "body", y: 106, w: 0.92, h: 2 },
        { type: "body", y: 115, w: 0.85, h: 2 },
        { type: "body", y: 124, w: 0.78, h: 2 },
        { type: "body", y: 133, w: 0.6, h: 2 },
        { type: "body", y: 142, w: 0.35, h: 2 },
    ];

    const getStyle = (type: string) => {
        switch (type) {
            case "label": return { bg: TOKENS.sage, opacity: 0.4, radius: 1 };
            case "prompt": return { bg: TOKENS.cream, opacity: 0.55, radius: 1 };
            default: return { bg: TOKENS.creamDim, opacity: 0.25, radius: 1 };
        }
    };

    return (
        <div style={{ width: w, height: h, position: "relative", overflow: "hidden" }}>
            <div style={{ position: "absolute", top: 77 + pad, left: pad, right: pad, height: 1, background: TOKENS.creamFaint, opacity: 0.15 * fadeIn }} />
            {items.map((item, i) => {
                const s = getStyle(item.type);
                const stagger = clamp01((fadeIn - i * 0.04) / 0.3);
                const itemOpacity = s.opacity * ease(stagger);
                const drift = lerp(4, 0, ease(stagger));
                return (
                    <div key={i} style={{
                        position: "absolute",
                        top: item.y + pad + drift,
                        left: pad,
                        width: item.w * innerW,
                        height: item.h,
                        background: s.bg,
                        borderRadius: s.radius,
                        opacity: itemOpacity,
                    }} />
                );
            })}
        </div>
    );
}

// ═══════════════════════════════════════════════════════
// useAnimation HOOK (rAF-based)
// ═══════════════════════════════════════════════════════

function useAnimation(dur: number) {
    const [phase, setPhase] = useState<"idle" | "playing" | "done">("idle");
    const [elapsed, setElapsed] = useState(0);
    const raf = useRef<number | null>(null);
    const startTime = useRef<number | null>(null);

    const play = useCallback(() => {
        setPhase("playing");
        setElapsed(0);
        startTime.current = performance.now();
        const tick = (now: number) => {
            const e = now - startTime.current!;
            setElapsed(Math.min(e, dur));
            if (e < dur) {
                raf.current = requestAnimationFrame(tick);
            } else {
                setPhase("done");
            }
        };
        raf.current = requestAnimationFrame(tick);
    }, [dur]);

    useEffect(() => {
        return () => { if (raf.current) cancelAnimationFrame(raf.current); };
    }, []);

    return { phase, elapsed, play };
}

// ═══════════════════════════════════════════════════════
// DATE FORMATTING
// ═══════════════════════════════════════════════════════

function formatDate(dateStr: string): { monthDay: string; year: string } {
    const d = new Date(dateStr + "T12:00:00");
    const months = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
    return {
        monthDay: `${months[d.getMonth()]} ${d.getDate()}`,
        year: String(d.getFullYear()),
    };
}

// ═══════════════════════════════════════════════════════
// MAIN COMPONENT
// ═══════════════════════════════════════════════════════

export function FoldStampAnimation({ rating, date, isMobile, startDelay = 0, onComplete }: FoldStampAnimationProps) {
    const dur = 6000;
    const { phase, elapsed, play } = useAnimation(dur);
    const onCompleteRef = useRef(onComplete);
    onCompleteRef.current = onComplete;
    const completeFired = useRef(false);
    const [overlayVisible, setOverlayVisible] = useState(false);

    const rd = RATING_CONFIG[String(rating)];
    const { monthDay, year } = formatDate(date);

    const fullW = isMobile ? 180 : 220;
    const fullH = isMobile ? 278 : 340;
    const halfH = fullH / 2;
    const halfW = fullW / 2;

    // Fade in overlay immediately, delay rAF animation start
    useEffect(() => {
        // Trigger CSS fade-in on next frame
        requestAnimationFrame(() => setOverlayVisible(true));
        const timer = setTimeout(() => play(), startDelay);
        return () => clearTimeout(timer);
    }, [play, startDelay]);

    // Fire onComplete at slide-off point
    useEffect(() => {
        if (elapsed >= 5100 && !completeFired.current) {
            completeFired.current = true;
            onCompleteRef.current();
        }
    }, [elapsed]);

    // ─── Timeline progress values ─────────────────────────
    const tTextIn  = ease(rangeT(elapsed, 0, 400));
    const tFL1     = ease(rangeT(elapsed, 600, 850));
    const tFold1   = ease(rangeT(elapsed, 900, 1700));
    const tFL2     = ease(rangeT(elapsed, 1700, 1950));
    const tFold2   = ease(rangeT(elapsed, 2000, 2800));
    const tFlip    = ease(rangeT(elapsed, 3100, 3900));
    const tStampR  = rangeT(elapsed, 4200, 4800);
    const tStamp   = isMobile
        ? ease(tStampR)   // cubic-bezier for mobile
        : (tStampR > 0 ? springBounce(tStampR) : 0);
    const tFlash   = rangeT(elapsed, 4600, 4900);
    const tSlide   = ease(rangeT(elapsed, 4800, 5100));

    // ─── Phase booleans ───────────────────────────────────
    const preFold1  = elapsed < 900;
    const fold1Act  = elapsed >= 900 && elapsed < 1700;
    const fold1Done = elapsed >= 1700;
    const preFold2  = fold1Done && elapsed < 2000;
    const fold2Act  = elapsed >= 2000 && elapsed < 2800;
    const fold2Done = elapsed >= 2800;
    const flipAct   = elapsed >= 3100 && elapsed < 3900;
    const flipDone  = elapsed >= 3900;

    // ─── Derived geometry ─────────────────────────────────
    const fold1Angle = tFold1 * 180;
    const fold2Angle = tFold2 * 180;
    const flipAngle  = tFlip * 180;
    const stampDrop  = tStamp * 50;
    const slideOff   = tSlide * 600;

    const contW = fold2Done ? halfW : fullW;
    const contH = fold1Done ? halfH : fullH;

    // Recenter offsets
    const tR1 = ease(rangeT(elapsed, 1700, 2000));
    const centerOffsetY = (fold1Done && elapsed < 2000) ? lerp(halfH / 2, 0, tR1) : 0;
    const tR2 = ease(rangeT(elapsed, 2800, 3100));
    const centerOffsetX = (fold2Done && elapsed < 3100) ? lerp(-halfW / 2, 0, tR2) : 0;

    const cardBorder = `2px solid ${TOKENS.creamDim}`;
    const shadow = tStampR > 0
        ? `0 ${lerp(20, 2, tStamp)}px ${lerp(40, 4, tStamp)}px rgba(0,0,0,0.6)`
        : `0 4px 24px rgba(0,0,0,0.3)`;

    return (
        <div style={{
            position: "fixed",
            inset: 0,
            zIndex: 9999,
            background: TOKENS.bg,
            display: "flex",
            alignItems: "center",
            opacity: overlayVisible ? 1 : 0,
            transition: "opacity 0.35s ease",
            justifyContent: "center",
            overflow: "hidden",
        }}>
            {/* Card animation */}
            {elapsed < 5100 && (
                <div style={{
                    position: "relative",
                    transform: `translate(${centerOffsetX}px, ${stampDrop + slideOff + centerOffsetY}px)`,
                    perspective: 1200,
                }}>
                    <div style={{
                        position: "relative",
                        width: contW,
                        height: contH,
                        transformStyle: "preserve-3d",
                        transform: (flipAct || flipDone) ? `rotateY(${flipAngle}deg)` : "none",
                        transformOrigin: "center center",
                    }}>
                        {/* ══════ FRONT FACE ══════ */}
                        <div style={{
                            position: "absolute",
                            inset: 0,
                            width: contW,
                            height: contH,
                            backfaceVisibility: "hidden",
                        }}>
                            {/* PRE-FOLD: full transcript card */}
                            {preFold1 && (
                                <div style={{
                                    width: fullW,
                                    height: fullH,
                                    borderRadius: 4,
                                    border: cardBorder,
                                    background: TOKENS.surface,
                                    overflow: "hidden",
                                    position: "relative",
                                    boxShadow: shadow,
                                }}>
                                    <TranscriptContent w={fullW} h={fullH} isMobile={isMobile} fadeIn={tTextIn} />
                                    {/* Fold line 1 preview */}
                                    {tFL1 > 0 && (
                                        <>
                                            <svg style={{ position: "absolute", left: 0, top: "50%", width: "100%", height: 2, transform: "translateY(-1px)", opacity: tFL1, zIndex: 6 }}>
                                                <line x1="10" y1="0" x2={fullW - 10} y2="0" stroke={TOKENS.cream} strokeWidth="1.5" strokeDasharray="5 4" opacity="0.6" />
                                            </svg>
                                            <div style={{ position: "absolute", left: "50%", top: "25%", transform: "translate(-50%,-50%)", opacity: tFL1, zIndex: 6 }}>
                                                <svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke={TOKENS.cream} strokeWidth="1.5" strokeLinecap="round" opacity="0.5">
                                                    <path d="M10 4 L10 14" /><path d="M6 11 L10 15 L14 11" />
                                                </svg>
                                            </div>
                                        </>
                                    )}
                                </div>
                            )}

                            {/* FOLD 1: top half folds down */}
                            {fold1Act && (
                                <div style={{ width: fullW, height: fullH, position: "relative" }}>
                                    {/* Bottom half (stationary) */}
                                    <div style={{
                                        position: "absolute",
                                        bottom: 0,
                                        left: 0,
                                        width: fullW,
                                        height: halfH,
                                        borderRadius: "0 0 4px 4px",
                                        border: cardBorder,
                                        borderTop: "none",
                                        background: TOKENS.surface,
                                        overflow: "hidden",
                                        boxShadow: shadow,
                                    }}>
                                        <div style={{ position: "relative", top: -halfH }}>
                                            <TranscriptContent w={fullW} h={fullH} isMobile={isMobile} fadeIn={1} />
                                        </div>
                                    </div>
                                    {/* Top half (folding flap) */}
                                    <div style={{
                                        position: "absolute",
                                        top: 0,
                                        left: 0,
                                        width: fullW,
                                        height: halfH,
                                        transformOrigin: "bottom center",
                                        transform: `rotateX(${fold1Angle}deg)`,
                                        transformStyle: "preserve-3d",
                                        zIndex: 3,
                                    }}>
                                        {/* Front of flap */}
                                        <div style={{
                                            position: "absolute",
                                            inset: 0,
                                            borderRadius: "4px 4px 0 0",
                                            border: cardBorder,
                                            borderBottom: "none",
                                            background: TOKENS.surface,
                                            overflow: "hidden",
                                            backfaceVisibility: "hidden",
                                        }}>
                                            <TranscriptContent w={fullW} h={fullH} isMobile={isMobile} fadeIn={1} />
                                        </div>
                                        {/* Back of flap (blank) */}
                                        <div style={{
                                            position: "absolute",
                                            inset: 0,
                                            borderRadius: "0 0 4px 4px",
                                            border: cardBorder,
                                            borderTop: "none",
                                            background: TOKENS.surface,
                                            backfaceVisibility: "hidden",
                                            transform: "rotateX(180deg)",
                                        }} />
                                    </div>
                                </div>
                            )}

                            {/* BETWEEN FOLDS: blank surface after fold 1 */}
                            {preFold2 && (
                                <div style={{
                                    width: fullW,
                                    height: halfH,
                                    borderRadius: 4,
                                    border: cardBorder,
                                    background: TOKENS.surface,
                                    overflow: "hidden",
                                    position: "relative",
                                    boxShadow: shadow,
                                }}>
                                    <div style={{ position: "absolute", left: 3, right: 3, bottom: 0, height: 1, background: TOKENS.creamFaint, opacity: 0.2 }} />
                                    {/* Fold line 2 preview */}
                                    {tFL2 > 0 && (
                                        <>
                                            <svg style={{ position: "absolute", left: "50%", top: 0, width: 2, height: "100%", transform: "translateX(-1px)", opacity: tFL2, zIndex: 6 }}>
                                                <line x1="0" y1="8" x2="0" y2={halfH - 8} stroke={TOKENS.cream} strokeWidth="1.5" strokeDasharray="5 4" opacity="0.6" />
                                            </svg>
                                            <div style={{ position: "absolute", left: "73%", top: "50%", transform: "translate(-50%,-50%)", opacity: tFL2, zIndex: 6 }}>
                                                <svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke={TOKENS.cream} strokeWidth="1.5" strokeLinecap="round" opacity="0.5">
                                                    <path d="M15 10 L5 10" /><path d="M8 6 L4 10 L8 14" />
                                                </svg>
                                            </div>
                                        </>
                                    )}
                                </div>
                            )}

                            {/* FOLD 2: right half folds left */}
                            {fold2Act && (
                                <div style={{ width: fullW, height: halfH, position: "relative" }}>
                                    {/* Left half (stationary) */}
                                    <div style={{
                                        position: "absolute",
                                        top: 0,
                                        left: 0,
                                        width: halfW,
                                        height: halfH,
                                        borderRadius: "4px 0 0 4px",
                                        border: cardBorder,
                                        borderRight: "none",
                                        background: TOKENS.surface,
                                        overflow: "hidden",
                                        boxShadow: shadow,
                                    }}>
                                        <div style={{ position: "absolute", left: 3, right: 0, bottom: 0, height: 1, background: TOKENS.creamFaint, opacity: 0.2 }} />
                                    </div>
                                    {/* Right half (folding flap) */}
                                    <div style={{
                                        position: "absolute",
                                        top: 0,
                                        left: halfW,
                                        width: halfW,
                                        height: halfH,
                                        transformOrigin: "left center",
                                        transform: `rotateY(${-fold2Angle}deg)`,
                                        transformStyle: "preserve-3d",
                                        zIndex: 3,
                                    }}>
                                        {/* Front of flap (blank) */}
                                        <div style={{
                                            position: "absolute",
                                            inset: 0,
                                            borderRadius: "0 4px 4px 0",
                                            border: cardBorder,
                                            borderLeft: "none",
                                            background: TOKENS.surface,
                                            backfaceVisibility: "hidden",
                                        }}>
                                            <div style={{ position: "absolute", left: 0, right: 3, bottom: 0, height: 1, background: TOKENS.creamFaint, opacity: 0.2 }} />
                                        </div>
                                        {/* Back of flap (date revealed) */}
                                        <div style={{
                                            position: "absolute",
                                            inset: 0,
                                            borderRadius: "4px 0 0 4px",
                                            border: cardBorder,
                                            borderRight: "none",
                                            background: TOKENS.surface,
                                            backfaceVisibility: "hidden",
                                            transform: "rotateY(180deg)",
                                            display: "flex",
                                            alignItems: "center",
                                            justifyContent: "center",
                                            flexDirection: "column",
                                            gap: 3,
                                        }}>
                                            <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: isMobile ? 10 : 12, color: TOKENS.cream, letterSpacing: "0.05em", zIndex: 1 }}>{monthDay}</span>
                                            <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: isMobile ? 8 : 9, color: TOKENS.creamDim, zIndex: 1 }}>{year}</span>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* AFTER FOLD 2: date visible booklet */}
                            {fold2Done && (
                                <div style={{
                                    width: halfW,
                                    height: halfH,
                                    borderRadius: 2,
                                    border: cardBorder,
                                    background: TOKENS.surface,
                                    overflow: "hidden",
                                    position: "relative",
                                    boxShadow: shadow,
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "center",
                                    flexDirection: "column",
                                    gap: 3,
                                }}>
                                    <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: isMobile ? 10 : 12, color: TOKENS.cream, letterSpacing: "0.05em", zIndex: 1 }}>{monthDay}</span>
                                    <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: isMobile ? 8 : 9, color: TOKENS.creamDim, zIndex: 1 }}>{year}</span>
                                    <div style={{ position: "absolute", left: 3, right: 3, bottom: 0, height: 1, background: TOKENS.creamFaint, opacity: 0.2 }} />
                                    <div style={{ position: "absolute", top: 3, bottom: 3, right: 0, width: 1, background: TOKENS.creamFaint, opacity: 0.2 }} />
                                </div>
                            )}
                        </div>

                        {/* ══════ BACK FACE — arrow + rating color ══════ */}
                        <div style={{
                            position: "absolute",
                            inset: 0,
                            width: contW,
                            height: contH,
                            borderRadius: 2,
                            border: `2px solid ${TOKENS.cream}`,
                            background: rd.color,
                            backfaceVisibility: "hidden",
                            transform: "rotateY(180deg)",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            overflow: "hidden",
                            boxShadow: shadow,
                        }}>
                            <DrawArrow type={rd.arrow} size={Math.min(42, halfW * 0.4)} />
                            {/* Spine line */}
                            <div style={{ position: "absolute", left: 0, top: 4, bottom: 4, width: 2, background: TOKENS.creamFaint, borderRadius: 1, opacity: 0.4 }} />
                            {/* Crease mark */}
                            <div style={{ position: "absolute", left: 3, right: 3, bottom: 0, height: 1, background: TOKENS.creamFaint, opacity: 0.15 }} />
                        </div>
                    </div>

                    {/* Ground shadow */}
                    {tStampR > 0 && tSlide === 0 && (
                        <div style={{
                            position: "absolute",
                            bottom: lerp(-35, -10, tStamp),
                            left: "50%",
                            transform: "translateX(-50%)",
                            width: contW * 0.6,
                            height: 5,
                            borderRadius: 99,
                            background: `radial-gradient(ellipse, rgba(0,0,0,${lerp(0, 0.4, tStamp)}) 0%, transparent 70%)`,
                        }} />
                    )}
                </div>
            )}

            {/* Flash ring on stamp impact */}
            {tFlash > 0 && tFlash < 1 && (
                <div style={{
                    position: "absolute",
                    left: "50%",
                    top: "50%",
                    transform: `translate(-50%, calc(-50% + ${stampDrop}px)) scale(${1 + tFlash * 1.8})`,
                    width: halfW + 20,
                    height: halfH + 20,
                    borderRadius: 4,
                    border: `1px solid ${TOKENS.cream}`,
                    opacity: 0.25 * (1 - tFlash),
                    pointerEvents: "none",
                }} />
            )}
        </div>
    );
}
