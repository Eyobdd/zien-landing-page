'use client';

import React from "react";
import { motion } from "framer-motion";
import { useMediaQuery } from "@/hooks/useMediaQuery";

interface CardProps {
    children: React.ReactNode;
    onClick?: () => void;
    style?: React.CSSProperties;
    // Optional rating to drive the background color (-2 to +2)
    rating?: number;
    // Specific background color override
    bgColor?: string;
}

const ratingColors: Record<number, string> = {
    [-2]: "var(--color-rating-minus2, #111)",
    [-1]: "var(--color-rating-minus1, #222)",
    [0]: "var(--color-rating-0, #333)",
    [1]: "var(--color-rating-plus1, #4a5c4e)",
    [2]: "var(--color-rating-plus2, #3d4a40)",
};

export function ZineCard({ children, onClick, style, rating, bgColor }: CardProps) {
    const background = bgColor || (rating !== undefined ? ratingColors[rating] : "var(--color-surface)");
    const isMobile = useMediaQuery('(max-width: 480px)');
    const frameOffset = isMobile ? "12px" : "28px";

    return (
        <div style={{ position: "relative", width: "100%", ...style }}>
            {/* Frame layer (behind, offset diagonally — reduced on mobile) */}
            <div style={{
                position: "absolute",
                top: frameOffset,
                left: `-${frameOffset}`,
                right: frameOffset,
                bottom: `-${frameOffset}`,
                border: "2px solid var(--color-frame-stroke)",
                borderRadius: "var(--radius-lg, 6px)",
                backgroundColor: "transparent",
                zIndex: 0,
                pointerEvents: "none",
            }} />

            {/* Body layer (on top) */}
            <motion.div
                onClick={onClick}
                whileHover={onClick ? { y: -4, x: 2 } : {}}
                transition={{ duration: 0.3, ease: [0.25, 0.46, 0.45, 0.94] }}
                style={{
                    position: "relative",
                    zIndex: 1,
                    border: "2px solid var(--color-cream)",
                    borderRadius: "var(--radius-lg, 6px)",
                    backgroundColor: background,
                    padding: "24px",
                    cursor: onClick ? "pointer" : "default",
                    boxShadow: "var(--shadow-lg)",
                    transition: "box-shadow 0.3s ease",
                }}
            >
                {children}
            </motion.div>
        </div>
    );
}
