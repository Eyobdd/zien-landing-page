'use client';

import React from "react";
import { S } from "@/lib/styles";

interface StandardCardProps {
    title: string;
    description?: string;
    actionLabel?: string;
    onAction?: () => void;
    children?: React.ReactNode;
    style?: React.CSSProperties;
}

export function StandardCard({ title, description, actionLabel, onAction, children, style }: StandardCardProps) {
    return (
        <div style={{
            border: "2px solid var(--color-border)",
            borderRadius: "var(--radius-md, 3px)",
            padding: "24px",
            backgroundColor: "transparent",
            ...style,
        }}>
            <h3 style={{
                ...S.serifDisplay,
                fontSize: "16px",
                color: "var(--color-cream)",
                margin: 0,
                marginBottom: description || children ? "8px" : 0,
            }}>
                {title}
            </h3>
            {description && (
                <p style={{
                    ...S.sans,
                    fontSize: "13px",
                    color: "var(--color-text-secondary)",
                    lineHeight: 1.65,
                    margin: 0,
                    marginBottom: children || actionLabel ? "16px" : 0,
                }}>
                    {description}
                </p>
            )}
            {children}
            {actionLabel && onAction && (
                <>
                    <div style={{
                        borderTop: "1px solid var(--color-border-subtle)",
                        margin: "16px 0",
                    }} />
                    <button
                        onClick={onAction}
                        style={{
                            ...S.mono,
                            fontSize: "10px",
                            color: "var(--color-sage)",
                            background: "none",
                            border: "none",
                            cursor: "pointer",
                            padding: 0,
                            letterSpacing: "0.05em",
                            textTransform: "lowercase",
                        }}
                    >
                        {actionLabel}
                    </button>
                </>
            )}
        </div>
    );
}
