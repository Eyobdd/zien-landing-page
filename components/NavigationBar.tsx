'use client';

import { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "framer-motion";
import { ZienLogo } from "@/components/ZienLogo";
import { ChevronLeft } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { S } from "@/lib/styles";

// ── Floating Action Portal ────────────────────────────────────────────────────
export function FloatingAction({ children }: { children: React.ReactNode }) {
    const [mounted, setMounted] = useState(false);
    useEffect(() => setMounted(true), []);
    if (!mounted) return null;
    const slot = document.getElementById("action-slot");
    if (!slot) return null;
    return createPortal(children, slot);
}

// ── Floating Navigation Bar ───────────────────────────────────────────────────
export function NavigationBar() {
    const pathname = usePathname();
    const router = useRouter();
    const [mounted, setMounted] = useState(false);

    useEffect(() => setMounted(true), []);

    if (!mounted) return null;

    // NavigationGate only mounts this component on /zien* routes
    const isTranscript = pathname === "/zien/transcript";
    const shouldShowBrand = true;
    const canGoBack = isTranscript;

    const handleBack = () => {
        router.push("/zien");
    };

    return (
        <div style={{
            position: "fixed",
            bottom: "32px",
            left: "50%",
            transform: "translateX(-50%)",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "6px 10px",
            background: "rgba(20, 20, 20, 0.4)",
            backdropFilter: "blur(24px)",
            WebkitBackdropFilter: "blur(24px)",
            borderRadius: "999px",
            border: "1px solid rgba(232, 216, 213, 0.08)",
            width: "calc(100% - 48px)",
            maxWidth: "420px",
            zIndex: 1000,
            boxShadow: "0 10px 40px rgba(0,0,0,0.5)",
        }}>
            {/* Left Slot: Back */}
            <div style={{ display: "flex", alignItems: "center", minWidth: "80px" }}>
                <AnimatePresence mode="wait">
                    {canGoBack && (
                        <motion.button
                            key="back"
                            initial={{ opacity: 0, x: -10 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -10 }}
                            onClick={handleBack}
                            style={{
                                ...S.mono,
                                fontSize: "10px",
                                color: "var(--color-text-secondary)",
                                background: "none",
                                border: "none",
                                cursor: "pointer",
                                display: "flex",
                                alignItems: "center",
                                gap: "4px",
                                textTransform: "uppercase",
                                letterSpacing: "0.08em",
                                padding: "8px 12px",
                                borderRadius: "999px",
                            }}
                            whileHover={{ background: "rgba(255,255,255,0.05)", color: "var(--color-cream)" }}
                        >
                            <ChevronLeft size={12} />
                            <span>Back</span>
                        </motion.button>
                    )}
                </AnimatePresence>
            </div>

            {/* Center Slot: Brand */}
            <div style={{ flex: 1, display: "flex", justifyContent: "center" }}>
                <AnimatePresence mode="wait">
                    {shouldShowBrand && (
                        <motion.div
                            key="brand"
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: 10 }}
                            style={{ display: "flex", alignItems: "center", gap: "8px" }}
                        >
                            <ZienLogo size={16} style={S.sage} />
                            <span style={{
                                ...S.sans,
                                fontSize: "12px",
                                fontWeight: 600,
                                ...S.cream,
                                letterSpacing: "-0.01em",
                                opacity: 0.8
                            }}>Zien</span>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>

            {/* Right Slot: Actions */}
            <div id="action-slot" style={{ display: "flex", justifyContent: "flex-end", minWidth: "80px" }}>
                {/* Individual screens will portal their buttons here */}
            </div>
        </div>
    );
}
