'use client';

import React from "react";

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
    variant?: "minimal" | "standard";
    label?: string;
    hint?: string;
    error?: string;
}

export function Input({
    variant = "minimal",
    label,
    hint,
    error,
    style,
    ...props
}: InputProps) {
    const [focused, setFocused] = React.useState(false);

    const baseStyle: React.CSSProperties = {
        width: "100%",
        fontFamily: "var(--font-inter, Inter, sans-serif)",
        fontSize: "16px", // prevent zoom on iOS
        color: "var(--color-cream)",
        backgroundColor: "var(--color-surface)",
        outline: "none",
        transition: "border-color 0.2s ease",
    };

    const minimalStyle: React.CSSProperties = {
        ...baseStyle,
        border: "none",
        borderBottom: `2px solid ${focused ? "var(--color-sage)" : "var(--color-cream-dim)"}`,
        borderRadius: "var(--radius-sm, 2px) var(--radius-sm, 2px) 0 0",
        padding: "10px 12px",
    };

    const standardStyle: React.CSSProperties = {
        ...baseStyle,
        border: `1px solid ${focused ? "var(--color-sage)" : "var(--color-border)"}`,
        borderRadius: "var(--radius-md, 3px)",
        padding: "10px 12px",
    };

    return (
        <div style={{ display: "flex", flexDirection: "column", gap: "6px", width: "100%" }}>
            {label && (
                <label style={{
                    fontFamily: "var(--font-jetbrains, monospace)",
                    fontSize: "9px",
                    fontWeight: 500,
                    color: "var(--color-text-secondary)",
                    letterSpacing: "0.1em",
                    textTransform: "uppercase",
                }}>
                    {label}
                </label>
            )}
            <input
                onFocus={() => setFocused(true)}
                onBlur={() => setFocused(false)}
                style={{ ...(variant === "minimal" ? minimalStyle : standardStyle), ...style }}
                {...props}
            />
            {hint && !error && (
                <span style={{
                    fontFamily: "var(--font-jetbrains, monospace)",
                    fontSize: "9px",
                    color: "var(--color-text-muted)",
                }}>
                    {hint}
                </span>
            )}
            {error && (
                <span style={{
                    fontFamily: "var(--font-jetbrains, monospace)",
                    fontSize: "9px",
                    color: "var(--color-error)",
                }}>
                    {error}
                </span>
            )}
        </div>
    );
}
