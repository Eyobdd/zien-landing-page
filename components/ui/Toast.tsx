'use client';

import React from "react";
import { motion, AnimatePresence } from "framer-motion";

interface ToastProps {
    message: string;
    visible: boolean;
}

export function Toast({ message, visible }: ToastProps) {
    return (
        <AnimatePresence>
            {visible && (
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 20 }}
                    transition={{ duration: 0.3, ease: "easeOut" }}
                    style={{
                        position: "fixed",
                        bottom: "32px",
                        left: "50%",
                        transform: "translateX(-50%)",
                        backgroundColor: "var(--color-surface-raised)",
                        border: "1px solid var(--color-border)",
                        borderRadius: "var(--radius-lg, 6px)",
                        padding: "10px 20px",
                        fontFamily: "var(--font-jetbrains, monospace)",
                        fontSize: "11px",
                        color: "var(--color-cream)",
                        letterSpacing: "0.05em",
                        zIndex: 1000,
                        boxShadow: "var(--shadow-lg)",
                        whiteSpace: "nowrap",
                    }}
                >
                    {message}
                </motion.div>
            )}
        </AnimatePresence>
    );
}
