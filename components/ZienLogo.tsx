import React from "react";

interface ZienLogoProps {
    size?: number;
    className?: string;
    style?: React.CSSProperties;
}

export function ZienLogo({ size = 40, className = "", style }: ZienLogoProps) {
    return (
        <svg
            viewBox="0 0 80 80"
            fill="none"
            width={size}
            height={size}
            className={className}
            style={style}
        >
            {/* Back page */}
            <rect x="14" y="17" width="42" height="50" rx="2" stroke="currentColor" strokeWidth="2" fill="none" />
            {/* Front page */}
            <rect x="22" y="12" width="42" height="50" rx="2" stroke="currentColor" strokeWidth="2" fill="none" />
            {/* Eye circle */}
            <circle cx="43" cy="37" r="8" stroke="currentColor" strokeWidth="2" fill="none" />
            {/* Pupil — offset right = "looking forward" */}
            <circle cx="46" cy="37" r="2.5" fill="currentColor" />
        </svg>
    );
}
