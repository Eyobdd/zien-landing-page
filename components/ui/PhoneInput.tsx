'use client';

import React, { useState } from "react";

const COUNTRY_CODES = [
    { code: "+1", label: "US +1" },
];

interface PhoneInputProps {
    value: string;
    onChange: (value: string) => void;
    onKeyDown?: (e: React.KeyboardEvent<HTMLInputElement>) => void;
    autoFocus?: boolean;
    countryCode?: string;
    onCountryCodeChange?: (code: string) => void;
}

export function PhoneInput({ value, onChange, onKeyDown, autoFocus, countryCode = "+1", onCountryCodeChange }: PhoneInputProps) {
    const [focused, setFocused] = React.useState(false);
    const [selectedCode, setSelectedCode] = React.useState(countryCode);
    const inputRef = React.useRef<HTMLInputElement>(null);

    React.useEffect(() => {
        if (autoFocus && inputRef.current) {
            inputRef.current.focus();
        }
    }, [autoFocus]);

    const handleCodeChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const newCode = e.target.value;
        setSelectedCode(newCode);
        onCountryCodeChange?.(newCode);
    };

    return (
        <div style={{ display: "flex", alignItems: "stretch", gap: "8px", width: "100%" }}>
            {/* Country code selector */}
            <div style={{
                position: "relative",
                display: "flex",
                alignItems: "center",
            }}>
                <select
                    value={selectedCode}
                    onChange={handleCodeChange}
                    style={{
                        appearance: "none",
                        WebkitAppearance: "none",
                        display: "flex",
                        alignItems: "center",
                        padding: "10px 28px 10px 12px",
                        border: `1px solid ${focused ? "var(--color-sage)" : "var(--color-border)"}`,
                        borderRadius: "var(--radius-md, 3px)",
                        backgroundColor: "var(--color-surface)",
                        fontFamily: "var(--font-jetbrains, monospace)",
                        fontSize: "13px",
                        color: "var(--color-cream)",
                        cursor: "pointer",
                        outline: "none",
                        transition: "border-color 0.2s ease",
                        height: "100%",
                    }}
                >
                    {COUNTRY_CODES.map((c, i) => (
                        <option key={`${c.code}-${i}`} value={c.code} style={{ backgroundColor: "var(--color-surface)", color: "var(--color-cream)" }}>
                            {c.label}
                        </option>
                    ))}
                </select>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="12" height="12" style={{ color: "var(--color-text-muted)", position: "absolute", right: "8px", pointerEvents: "none" }}>
                    <polyline points="6 9 12 15 18 9" />
                </svg>
            </div>

            {/* Number input */}
            <input
                ref={inputRef}
                type="tel"
                value={value}
                onChange={e => onChange(e.target.value.replace(/[^0-9\-\s\(\)]/g, ""))}
                onKeyDown={onKeyDown}
                onFocus={() => setFocused(true)}
                onBlur={() => setFocused(false)}
                placeholder="(555) 000-0000"
                maxLength={14}
                style={{
                    flex: 1,
                    fontFamily: "var(--font-jetbrains, monospace)",
                    fontSize: "16px",
                    color: "var(--color-cream)",
                    backgroundColor: "var(--color-surface)",
                    border: `1px solid ${focused ? "var(--color-sage)" : "var(--color-border)"}`,
                    borderRadius: "var(--radius-md, 3px)",
                    padding: "10px 14px",
                    outline: "none",
                    letterSpacing: "0.1em",
                    transition: "border-color 0.2s ease",
                }}
            />
        </div>
    );
}
