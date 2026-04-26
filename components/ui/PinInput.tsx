'use client';

import React, { useRef, useEffect, useState } from "react";
import { motion } from "framer-motion";

interface PinInputProps {
    value: string;
    onChange: (value: string) => void;
    onComplete?: (value: string) => void;
    error?: boolean;
    length?: number;
    disabled?: boolean;
}

export function PinInput({ value, onChange, onComplete, error = false, length = 6, disabled = false }: PinInputProps) {
    const inputRefs = useRef<(HTMLInputElement | null)[]>([]);
    // Ensure we always have an array of length exactly `length`, padded with spaces
    const paddedValue = value.padEnd(length, " ");
    const digits = paddedValue.split("").slice(0, length);
    const [focusedIndex, setFocusedIndex] = useState<number | null>(null);

    // Auto-focus first digit on mount
    useEffect(() => {
        const timer = setTimeout(() => {
            inputRefs.current[0]?.focus();
        }, 500);
        return () => clearTimeout(timer);
    }, []);

    // Refocus first slot when value is cleared externally (e.g. after failed verification)
    useEffect(() => {
        if (value === "") {
            inputRefs.current[0]?.focus();
        }
    }, [value]);

    const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
        if (disabled) { e.preventDefault(); return; }
        if (e.key === "Backspace") {
            e.preventDefault(); // Prevent default browser backspace behavior
            
            const newDigits = [...digits];
            
            // If current slot has a value, clear it
            if (newDigits[index] !== " ") {
                newDigits[index] = " ";
                const next = newDigits.join("");
                onChange(next.trimEnd()); // trim trailing spaces when reporting back
            } 
            // If current slot is empty and not at the beginning, move back and clear previous
            else if (index > 0) {
                newDigits[index - 1] = " ";
                inputRefs.current[index - 1]?.focus();
                const next = newDigits.join("");
                onChange(next.trimEnd());
            }
        } else if (e.key === "ArrowLeft" && index > 0) {
            e.preventDefault();
            inputRefs.current[index - 1]?.focus();
        } else if (e.key === "ArrowRight" && index < length - 1) {
            e.preventDefault();
            inputRefs.current[index + 1]?.focus();
        }
    };

    const handleChange = (index: number, e: React.ChangeEvent<HTMLInputElement>) => {
        if (disabled) return;
        const raw = e.target.value.replace(/\D/g, "");
        if (!raw) return;

        // Take the last typed character
        const char = raw[raw.length - 1];
        
        const newDigits = [...digits];
        newDigits[index] = char;
        
        // When sending back, trim trailing spaces but keep internal spaces
        // e.g. "1 3   " -> "1 3"
        // This ensures the parent component gets the correct value length
        // but we preserve the spaces internally for rendering empty slots
        let nextValue = newDigits.join("");
        
        // If they pasted a full code, handle that
        if (raw.length > 1) {
            nextValue = raw.slice(0, length).padEnd(length, " ");
            onChange(nextValue.trimEnd());
            
            // Focus the next empty slot or the last slot
            const nextEmptyIndex = nextValue.indexOf(" ");
            if (nextEmptyIndex !== -1 && nextEmptyIndex < length) {
                inputRefs.current[nextEmptyIndex]?.focus();
            } else {
                inputRefs.current[length - 1]?.focus();
            }
            
            if (nextValue.length === length && !nextValue.includes(" ")) {
                onComplete?.(nextValue);
            }
            return;
        }

        onChange(nextValue.trimEnd());

        // Auto-advance
        if (index < length - 1) {
            inputRefs.current[index + 1]?.focus();
        } 
        
        // Check completion — only when every slot is a digit
        const allFilled = newDigits.every(d => d !== " " && /\d/.test(d));
        if (allFilled) {
            onComplete?.(newDigits.join(""));
        }
    };

    return (
        <motion.div
            animate={error ? { x: [-8, 8, -6, 6, -4, 4, 0] } : {}}
            transition={{ duration: 0.4 }}
            style={{ display: "flex", gap: "6px", justifyContent: "center", width: "100%" }}
        >
            {Array.from({ length }, (_, i) => {
                const char = digits[i];
                const hasValue = char !== " ";
                return (
                    <input
                        key={i}
                        ref={el => { inputRefs.current[i] = el; }}
                        type="text"
                        inputMode="numeric"
                        // max length 2 to allow capturing the newly typed char even if slot is full
                        maxLength={2}
                        value={hasValue ? char : ""}
                        onChange={e => handleChange(i, e)}
                        onKeyDown={e => handleKeyDown(i, e)}
                        onFocus={e => { e.target.select(); setFocusedIndex(i); }}
                        onBlur={() => setFocusedIndex(null)}
                        style={{
                            flex: 1,
                            maxWidth: "48px",
                            minWidth: "36px",
                            height: "56px",
                            textAlign: "center",
                            fontFamily: "var(--font-jetbrains, monospace)",
                            fontSize: "18px",
                            fontWeight: 500,
                            color: "var(--color-cream)",
                            backgroundColor: hasValue ? "var(--color-surface-raised)" : "var(--color-surface)",
                            border: `2px solid ${error
                                    ? "var(--color-error)"
                                    : focusedIndex === i
                                        ? "var(--color-sage)"
                                        : hasValue
                                            ? "var(--color-cream-dim)"
                                            : "var(--color-border)"
                                }`,
                            borderRadius: "var(--radius-lg, 6px)",
                            outline: "none",
                            boxShadow: focusedIndex === i ? "0 0 0 3px var(--color-sage-faint)" : "none",
                            transition: "border-color 0.2s ease, background-color 0.2s ease, box-shadow 0.2s ease",
                            caretColor: "transparent",
                        }}
                    />
                );
            })}
        </motion.div>
    );
}
