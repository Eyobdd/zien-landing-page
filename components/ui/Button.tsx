'use client';

import React from "react";
import { motion } from "framer-motion";

type ButtonVariant = "primary" | "secondary" | "ghost" | "text";
type ButtonSize = "sm" | "md" | "lg";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: ButtonVariant;
    size?: ButtonSize;
    fullWidth?: boolean;
    children: React.ReactNode;
}

const variantStyles: Record<ButtonVariant, React.CSSProperties> = {
    primary: {
        backgroundColor: "var(--color-sage)",
        color: "var(--color-bg)",
        borderWidth: "2px",
        borderStyle: "solid",
        borderColor: "var(--color-sage)",
    },
    secondary: {
        backgroundColor: "transparent",
        color: "var(--color-cream)",
        borderWidth: "2px",
        borderStyle: "solid",
        borderColor: "var(--color-cream)",
    },
    ghost: {
        backgroundColor: "transparent",
        color: "var(--color-text-secondary)",
        borderWidth: "2px",
        borderStyle: "solid",
        borderColor: "var(--color-border)",
    },
    text: {
        backgroundColor: "transparent",
        color: "var(--color-sage)",
        borderWidth: "2px",
        borderStyle: "solid",
        borderColor: "transparent",
    },
};

const sizeStyles: Record<ButtonSize, React.CSSProperties> = {
    sm: { padding: "8px 12px", fontSize: "11px" },
    md: { padding: "12px 20px", fontSize: "13px" },
    lg: { padding: "16px 24px", fontSize: "16px" },
};

export function Button({
    variant = "primary",
    size = "md",
    fullWidth = false,
    children,
    disabled,
    style,
    ...props
}: ButtonProps) {
    const [hovered, setHovered] = React.useState(false);

    const hoverOverrides: Partial<Record<ButtonVariant, React.CSSProperties>> = {
        primary: { backgroundColor: "#8da191", borderColor: "#8da191" },
        secondary: { backgroundColor: "var(--color-cream)", color: "var(--color-bg)" },
        ghost: { borderColor: "var(--color-cream)", color: "var(--color-cream)" },
        text: { backgroundColor: "var(--color-sage-faint)" },
    };

    return (
        <motion.button
            onMouseEnter={() => setHovered(true)}
            onMouseLeave={() => setHovered(false)}
            disabled={disabled}
            style={{
                ...variantStyles[variant],
                ...(hovered && !disabled ? hoverOverrides[variant] : {}),
                ...sizeStyles[size],
                width: fullWidth ? "100%" : "auto",
                fontFamily: "var(--font-inter, Inter, sans-serif)",
                fontWeight: 500,
                borderRadius: "var(--radius-md, 3px)",
                cursor: disabled ? "not-allowed" : "pointer",
                transition: "background-color 0.2s ease, border-color 0.2s ease, color 0.2s ease",
                opacity: disabled ? 0.5 : 1,
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                gap: "8px",
                textDecoration: "none",
                outline: "none",
                ...style,
            }}
            {...(props as React.ComponentProps<typeof motion.button>)}
        >
            {children}
        </motion.button>
    );
}
