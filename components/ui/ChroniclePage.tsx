'use client';

import React from "react";

type Rating = -2 | -1 | 0 | 1 | 2;

interface ChroniclePageProps {
    rating?: Rating;
    hasEntry: boolean;
    isFuture?: boolean;
    size?: 'sm' | 'md';
    fluid?: boolean;
    pulse?: boolean;
    onClick?: () => void;
}

const RATING_COLORS: Record<Rating, string> = {
    '-2': 'var(--color-rating-minus2)',
    '-1': 'var(--color-rating-minus1)',
    '0': 'var(--color-rating-0)',
    '1': 'var(--color-rating-plus1)',
    '2': 'var(--color-rating-plus2)',
};

// Hand-drawn SVG arrow paths from the design system (viewBox 0 0 48 48)
// Each rating has one or two <path> elements for the organic, wobbly style
const ARROW_PATHS: Record<Rating, { paths: string[]; needsLinejoin: boolean }> = {
    '-2': {
        paths: [
            "M24 10 C24.5 14, 23.5 20, 24 28 C24.2 32, 23.8 36, 24 38",
            "M17 30 C19 33, 22 36, 24 38 C26 36, 29 33, 31 30",
        ],
        needsLinejoin: true,
    },
    '-1': {
        paths: [
            "M14 14 C20 19, 26 25, 34 33",
            "M25 34 L34 33 L33 24",
        ],
        needsLinejoin: true,
    },
    '0': {
        paths: [
            "M10 24 C16 23.5, 22 24.5, 28 24 C34 23.5, 38 24.2, 38 24",
        ],
        needsLinejoin: false,
    },
    '1': {
        paths: [
            "M14 34 C20 29, 26 23, 34 15",
            "M25 14 L34 15 L33 24",
        ],
        needsLinejoin: true,
    },
    '2': {
        paths: [
            "M24 38 C23.5 34, 24.5 28, 24 20 C23.8 16, 24.2 12, 24 10",
            "M17 18 C19 15, 22 12, 24 10 C26 12, 29 15, 31 18",
        ],
        needsLinejoin: true,
    },
};

// Neutral horizontal arrow used for incomplete (unfilled) days
const INCOMPLETE_ARROW_PATH = "M10 24 C16 23.5, 22 24.5, 28 24 C34 23.5, 38 24.2, 38 24";

function RatingArrow({ rating, hasEntry, isFuture }: { rating: Rating; hasEntry: boolean; isFuture?: boolean }) {
    const arrowSize = 32;
    const stroke = "var(--color-cream)";

    if (!hasEntry) {
        // Future days: no arrow at all
        if (isFuture) return null;
        // Missed past day: very faint horizontal arrow
        return (
            <svg width={arrowSize} height={arrowSize} viewBox="0 0 48 48" fill="none" style={{ opacity: 0.1 }}>
                <path d={INCOMPLETE_ARROW_PATH} stroke={stroke} strokeWidth={2.5} strokeLinecap="round" />
            </svg>
        );
    }

    const { paths, needsLinejoin } = ARROW_PATHS[rating];

    return (
        <svg width={arrowSize} height={arrowSize} viewBox="0 0 48 48" fill="none">
            {paths.map((d, i) => (
                <path
                    key={i}
                    d={d}
                    stroke={stroke}
                    strokeWidth={2.5}
                    strokeLinecap="round"
                    strokeLinejoin={needsLinejoin ? "round" : undefined}
                />
            ))}
        </svg>
    );
}

export function ChroniclePage({ rating = 0, hasEntry, isFuture = false, size = 'md', fluid = false, pulse = false, onClick }: ChroniclePageProps) {
    const fixedDimensions = size === 'sm' ? { width: 48, height: 74 } : { width: 56, height: 86 };
    const sizeStyle = fluid
        ? { width: '100%' as const, aspectRatio: '1 / 1.545' }
        : { width: fixedDimensions.width, height: fixedDimensions.height };

    const borderStyle = hasEntry
        ? "2px solid rgba(232, 216, 213, 0.5)"
        : "2px dashed var(--color-frame-stroke)";

    return (
        <div
            className={pulse ? "animate-chronicle-pulse" : undefined}
            onClick={hasEntry ? onClick : undefined}
            style={{
                ...sizeStyle,
                position: "relative",
                border: borderStyle,
                borderRadius: "var(--radius-sm, 2px)",
                backgroundColor: hasEntry ? RATING_COLORS[rating] : "transparent",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                cursor: hasEntry && onClick ? "pointer" : "default",
                transition: "background-color 0.2s ease, border-color 0.2s ease",
                flexShrink: 0,
                opacity: isFuture && !hasEntry ? 0.5 : 1,
            }}
        >
            <RatingArrow rating={rating} hasEntry={hasEntry} isFuture={isFuture} />
        </div>
    );
}
