'use client';

import React, { useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { S } from "@/lib/styles";

export interface ModalConfig {
    title: string;
    body: string;
    confirmLabel?: string;
    confirmDestructive?: boolean;
    onConfirm: () => void | Promise<void>;
}

interface Props {
    config: ModalConfig | null;
    onClose: () => void;
}

const ease = [0.25, 0.46, 0.45, 0.94] as const;

export function Modal({ config, onClose }: Props) {
    const isOpen = config !== null;

    useEffect(() => {
        if (!isOpen) return;
        const handler = (e: KeyboardEvent) => {
            if (e.key === "Escape") onClose();
        };
        window.addEventListener("keydown", handler);
        return () => window.removeEventListener("keydown", handler);
    }, [isOpen, onClose]);

    return (
        <AnimatePresence>
            {isOpen && config && (
                <>
                    {/* Backdrop */}
                    <motion.div
                        key="modal-backdrop"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.2, ease }}
                        onClick={onClose}
                        style={{
                            position: "fixed",
                            inset: 0,
                            backgroundColor: "rgba(0, 0, 0, 0.6)",
                            backdropFilter: "blur(2px)",
                            zIndex: 199,
                        }}
                    />

                    {/* Dialog */}
                    <motion.div
                        key="modal-dialog"
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        transition={{ duration: 0.2, ease }}
                        style={{
                            position: "fixed",
                            inset: 0,
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            zIndex: 200,
                            pointerEvents: "none",
                        }}
                    >
                        <div
                            style={{
                                width: "min(360px, calc(100vw - 48px))",
                                backgroundColor: "var(--color-bg)",
                                border: "2px solid var(--color-border)",
                                borderRadius: "var(--radius-md, 3px)",
                                padding: "28px 24px 24px 24px",
                                pointerEvents: "all",
                            }}
                        >
                            {/* Title */}
                            <p style={{
                                ...S.mono,
                                fontSize: "10px",
                                color: "var(--color-text-muted)",
                                textTransform: "uppercase",
                                letterSpacing: "0.1em",
                                margin: 0,
                                marginBottom: "12px",
                            }}>
                                {config.title}
                            </p>

                            {/* Body */}
                            <p style={{
                                ...S.sans,
                                fontSize: "14px",
                                color: "var(--color-cream)",
                                lineHeight: 1.6,
                                margin: 0,
                                marginBottom: "28px",
                            }}>
                                {config.body}
                            </p>

                            {/* Actions */}
                            <div style={{
                                display: "flex",
                                justifyContent: "flex-end",
                                gap: "16px",
                                borderTop: "1px solid var(--color-border-subtle)",
                                paddingTop: "16px",
                            }}>
                                <button
                                    onClick={onClose}
                                    style={{
                                        ...S.mono,
                                        fontSize: "10px",
                                        color: "var(--color-text-secondary)",
                                        background: "none",
                                        border: "none",
                                        cursor: "pointer",
                                        padding: "4px 0",
                                        letterSpacing: "0.05em",
                                    }}
                                >
                                    cancel
                                </button>
                                <button
                                    onClick={async () => {
                                        await config.onConfirm();
                                        onClose();
                                    }}
                                    style={{
                                        ...S.mono,
                                        fontSize: "10px",
                                        color: config.confirmDestructive
                                            ? "var(--color-error)"
                                            : "var(--color-sage)",
                                        background: "none",
                                        border: "none",
                                        cursor: "pointer",
                                        padding: "4px 0",
                                        letterSpacing: "0.05em",
                                    }}
                                >
                                    {config.confirmLabel ?? "confirm"}
                                </button>
                            </div>
                        </div>
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
}
