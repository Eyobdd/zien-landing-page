'use client';

import React from "react";
import { motion, AnimatePresence } from "framer-motion";

interface CheckboxProps {
    checked: boolean;
    onChange: () => void;
    label: string;
    id: string;
}

export function Checkbox({ checked, onChange, label, id }: CheckboxProps) {
    return (
        <button
            id={id}
            onClick={onChange}
            style={{
                display: "flex",
                alignItems: "flex-start",
                gap: "12px",
                background: "transparent",
                border: "none",
                borderRadius: 0,
                cursor: "pointer",
                padding: "8px 0",
                textAlign: "left",
                width: "100%",
            }}
        >
            {/* Circle checkbox */}
            <motion.div
                style={{
                    width: "24px",
                    height: "24px",
                    minWidth: "24px",
                    borderRadius: "50%",
                    border: `2px solid ${checked ? "var(--color-sage)" : "var(--color-border)"}`,
                    backgroundColor: checked ? "var(--color-sage)" : "transparent",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    transition: "background-color 0.2s ease, border-color 0.2s ease",
                    marginTop: "1px",
                }}
            >
                <AnimatePresence>
                    {checked && (
                        <motion.svg
                            initial={{ scale: 0.3, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.3, opacity: 0 }}
                            transition={{ type: "spring", stiffness: 500, damping: 25 }}
                            viewBox="0 0 12 12"
                            fill="none"
                            width="10"
                            height="10"
                        >
                            <path
                                d="M2 6l3 3 5-5"
                                stroke="var(--color-bg)"
                                strokeWidth="1.8"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            />
                        </motion.svg>
                    )}
                </AnimatePresence>
            </motion.div>

            {/* Label */}
            <span style={{
                fontFamily: "var(--font-inter, Inter, sans-serif)",
                fontSize: "13px",
                color: checked ? "var(--color-text-muted)" : "var(--color-cream)",
                textDecoration: checked ? "line-through" : "none",
                transition: "color 0.2s ease, text-decoration 0.2s ease",
                lineHeight: "1.6",
            }}>
                {label}
            </span>
        </button>
    );
}
