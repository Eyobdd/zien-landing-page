import React from "react";

export function AnimatedLogo({ size = 96 }: { size?: number }) {
    return (
        <svg
            viewBox="0 0 80 80"
            fill="none"
            width={size}
            height={size}
            style={{ overflow: "visible" }}
            className="animate-logo-wobble"
        >
            {/* Back page fill — sage pulse */}
            <rect
                x="15" y="18" width="40" height="48" rx="1"
                fill="var(--color-sage)"
                className="animate-page-pulse-back"
                style={{ transformOrigin: "center" }}
            />
            {/* Front page fill — sage pulse */}
            <rect
                x="23" y="13" width="40" height="48" rx="1"
                fill="var(--color-sage)"
                className="animate-page-pulse-front"
                style={{ transformOrigin: "center" }}
            />
            {/* Back page outline */}
            <rect
                x="14" y="17" width="42" height="50" rx="2"
                stroke="var(--color-cream)"
                strokeWidth="2"
                fill="none"
            />
            {/* Front page outline */}
            <rect
                x="22" y="12" width="42" height="50" rx="2"
                stroke="var(--color-cream)"
                strokeWidth="2"
                fill="none"
            />
            {/* Eye group — blinks */}
            <g className="animate-eye-blink" style={{ transformOrigin: "43px 37px" }}>
                <circle cx="43" cy="37" r="8" stroke="var(--color-cream)" strokeWidth="2" fill="none" />
                <circle cx="46" cy="37" r="2.5" fill="var(--color-cream)" />
            </g>
        </svg>
    );
}
