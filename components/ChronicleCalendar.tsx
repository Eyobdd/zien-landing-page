'use client';

import React, { useState, useMemo } from "react";
import { motion } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { ChroniclePage } from "@/components/ui/ChroniclePage";
import { getMockEntries, DayEntry } from "@/lib/mockData";
import { S } from "@/lib/styles";

const MONTH_NAMES = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
];

const DAY_LABELS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

interface ChronicleCalendarProps {
    onDayClick?: (entry: DayEntry) => void;
    compact?: boolean;
    pulseDate?: string;
    skipEntrance?: boolean;
}

export function ChronicleCalendar({ onDayClick, compact = false, pulseDate, skipEntrance = false }: ChronicleCalendarProps) {
    const today = new Date();
    const todayStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
    const [year, setYear] = useState(today.getFullYear());
    const [month, setMonth] = useState(today.getMonth());

    const entries = useMemo(() => getMockEntries(year, month), [year, month]);

    // Build calendar grid: weeks × 7 days (Mon-Sun)
    const weeks = useMemo(() => {
        const firstDay = new Date(year, month, 1);
        // getDay() returns 0=Sun, we want 0=Mon
        let startDow = firstDay.getDay() - 1;
        if (startDow < 0) startDow = 6;

        const grid: (DayEntry | null)[][] = [];
        let week: (DayEntry | null)[] = [];

        // Fill leading blanks
        for (let i = 0; i < startDow; i++) {
            week.push(null);
        }

        for (const entry of entries) {
            week.push(entry);
            if (week.length === 7) {
                grid.push(week);
                week = [];
            }
        }

        // Fill trailing blanks
        if (week.length > 0) {
            while (week.length < 7) {
                week.push(null);
            }
            grid.push(week);
        }

        return grid;
    }, [entries, year, month]);

    const canGoForward = !(year === today.getFullYear() && month === today.getMonth());

    const prevMonth = () => {
        if (month === 0) {
            setMonth(11);
            setYear(y => y - 1);
        } else {
            setMonth(m => m - 1);
        }
    };

    const nextMonth = () => {
        if (!canGoForward) return;
        if (month === 11) {
            setMonth(0);
            setYear(y => y + 1);
        } else {
            setMonth(m => m + 1);
        }
    };

    const jumpToToday = () => {
        setMonth(today.getMonth());
        setYear(today.getFullYear());
    };

    const pageSize = compact ? 'sm' as const : 'md' as const;
    const gap = compact ? 6 : 8;

    return (
        <div>
            {/* Month navigation */}
            <div style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                marginBottom: "20px",
            }}>
                <button
                    onClick={prevMonth}
                    style={{
                        background: "none",
                        border: "none",
                        cursor: "pointer",
                        color: "var(--color-text-secondary)",
                        padding: "8px",
                        display: "flex",
                        alignItems: "center",
                    }}
                >
                    <ChevronLeft size={16} />
                </button>
                {/* Center: month label + inline "today" ghost pill */}
                <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                    <span style={{
                        ...S.mono,
                        fontSize: "12px",
                        color: "var(--color-cream)",
                        letterSpacing: "0.08em",
                        textTransform: "uppercase",
                    }}>
                        {MONTH_NAMES[month]} {year}
                    </span>
                    <button
                        onClick={jumpToToday}
                        disabled={!canGoForward}
                        style={{
                            ...S.mono,
                            fontSize: "9px",
                            color: "var(--color-text-secondary)",
                            background: "none",
                            border: "1px solid var(--color-border)",
                            borderRadius: "var(--radius-full)",
                            cursor: canGoForward ? "pointer" : "default",
                            padding: "3px 8px",
                            letterSpacing: "0.06em",
                            opacity: canGoForward ? 1 : 0,
                            pointerEvents: canGoForward ? "auto" : "none",
                            transition: "opacity 0.2s ease, border-color 0.15s ease, color 0.15s ease",
                            whiteSpace: "nowrap",
                        }}
                        onMouseEnter={e => {
                            e.currentTarget.style.borderColor = "var(--color-cream)";
                            e.currentTarget.style.color = "var(--color-cream)";
                        }}
                        onMouseLeave={e => {
                            e.currentTarget.style.borderColor = "var(--color-border)";
                            e.currentTarget.style.color = "var(--color-text-secondary)";
                        }}
                    >
                        today
                    </button>
                </div>
                <button
                    onClick={nextMonth}
                    disabled={!canGoForward}
                    style={{
                        background: "none",
                        border: "none",
                        cursor: canGoForward ? "pointer" : "not-allowed",
                        color: canGoForward ? "var(--color-text-secondary)" : "var(--color-text-disabled)",
                        padding: "8px",
                        display: "flex",
                        alignItems: "center",
                    }}
                >
                    <ChevronRight size={16} />
                </button>
            </div>

            {/* Day labels */}
            <div style={{
                display: "grid",
                gridTemplateColumns: "repeat(7, 1fr)",
                gap: `${gap}px`,
                marginBottom: "8px",
            }}>
                {DAY_LABELS.map(label => (
                    <div key={label} style={{
                        ...S.mono,
                        fontSize: "7px",
                        color: "var(--color-text-muted)",
                        textAlign: "center",
                        letterSpacing: "0.05em",
                        textTransform: "uppercase",
                    }}>
                        {label}
                    </div>
                ))}
            </div>

            {/* Calendar grid — fluid, no horizontal scroll */}
            <div style={{
                display: "flex",
                flexDirection: "column",
                gap: `${gap}px`,
            }}>
                {weeks.map((week, wi) => (
                    <motion.div
                        key={`week-${wi}`}
                        initial={skipEntrance ? { opacity: 1, y: 0 } : { opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={skipEntrance ? { duration: 0 } : { delay: wi * 0.05, duration: 0.3 }}
                        style={{
                            display: "grid",
                            gridTemplateColumns: "repeat(7, minmax(0, 1fr))",
                            gap: `${gap}px`,
                        }}
                    >
                        {week.map((entry, di) => {
                            const isFuture = entry ? entry.date > todayStr : false;
                            return (
                                <div key={`${wi}-${di}`} style={{
                                    display: "flex",
                                    justifyContent: "center",
                                }}>
                                    {entry ? (
                                        <ChroniclePage
                                            rating={entry.rating}
                                            hasEntry={entry.hasEntry}
                                            isFuture={isFuture}
                                            size={pageSize}
                                            fluid
                                            pulse={pulseDate === entry.date}
                                            onClick={entry.hasEntry ? () => onDayClick?.(entry) : undefined}
                                        />
                                    ) : (
                                        <div style={{
                                            width: "100%",
                                            aspectRatio: "1 / 1.545",
                                        }} />
                                    )}
                                </div>
                            );
                        })}
                    </motion.div>
                ))}
            </div>
        </div>
    );
}
