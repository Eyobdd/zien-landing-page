'use client';

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { ZienLogo } from "@/components/ZienLogo";
import { ChronicleCalendar } from "@/components/ChronicleCalendar";
import { StandardCard } from "@/components/ui/StandardCard";
import { AuthGuard } from "@/components/AuthGuard";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/Button";
import { Checkbox } from "@/components/ui/Checkbox";
import { Settings, LogOut, Trash2, Phone } from "lucide-react";
import { deleteAccount } from "@/lib/data/auth";
import { getCallStatus } from "@/lib/data/calls";
import { getTodos, updateTodo, setTodos } from "@/lib/data/reflections";
import { S } from "@/lib/styles";
import { useModal } from "@/context/ModalContext";
import { useTodoDrawer } from "@/context/TodoDrawerContext";
import { DayEntry, getMockEntries } from "@/lib/mockData";
import { FoldStampAnimation } from "@/components/FoldStampAnimation";

function useIsMobile(breakpoint = 700) {
    const [isMobile, setIsMobile] = useState(false);
    useEffect(() => {
        const mql = window.matchMedia(`(max-width: ${breakpoint}px)`);
        setIsMobile(mql.matches);
        const handler = (e: MediaQueryListEvent) => setIsMobile(e.matches);
        mql.addEventListener("change", handler);
        return () => mql.removeEventListener("change", handler);
    }, [breakpoint]);
    return isMobile;
}

export default function HomePage() {
    const router = useRouter();
    const { signOut, updateUser, user } = useAuth();
    const { showModal } = useModal();
    const name = user?.name || '';
    const pronunciation = user?.pronunciation || '';
    const isMobile = useIsMobile();
    const todayStr = (() => {
        const d = new Date();
        return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    })();
    const [mounted, setMounted] = useState(false);
    const [foldLanding, setFoldLanding] = useState(false);
    const [showFoldAnimation, setShowFoldAnimation] = useState(false);
    const [showSettings, setShowSettings] = useState(false);
    const [editingName, setEditingName] = useState(false);
    const [editingPronunciation, setEditingPronunciation] = useState(false);
    const [nameValue, setNameValue] = useState(name);
    const [pronunciationValue, setPronunciationValue] = useState(pronunciation);

    // Get today's rating from mock data for fold animation
    const todayRating = (() => {
        const d = new Date();
        const entries = getMockEntries(d.getFullYear(), d.getMonth());
        const entry = entries.find(e => e.date === todayStr);
        return (entry?.hasEntry ? entry.rating : 1) as -2 | -1 | 0 | 1 | 2;
    })();

    useEffect(() => {
        setMounted(true);
        setNameValue(name);
        setPronunciationValue(pronunciation);

        try {
            // Detect arrival from fold+stamp animation (from /zien)
            if (sessionStorage.getItem("zien_fold_landing") === "true") {
                sessionStorage.removeItem("zien_fold_landing");
                setFoldLanding(true);
                window.scrollTo(0, 0);
            }
            // Detect arrival from /processing — show fold animation overlay
            if (sessionStorage.getItem("zien_fold_pending") === "true") {
                sessionStorage.removeItem("zien_fold_pending");
                setShowFoldAnimation(true);
                window.scrollTo(0, 0);
            }
        } catch { /* storage unavailable */ }
    }, [name, pronunciation]);

    const handleDayClick = (entry: DayEntry) => {
        try { sessionStorage.setItem('zien_transcript_referrer', '/home'); } catch { /* */ }
        router.push(`/zien/transcript?date=${entry.date}`);
    };

    const handleSignOut = () => {
        signOut();
        try {
            sessionStorage.removeItem("zien_onboarding");
        } catch {
            // storage unavailable
        }
        router.replace("/");
    };

    const handleDeleteAccount = () => {
        showModal({
            title: "Delete account",
            body: "Are you sure you want to delete your account? This cannot be undone.",
            confirmLabel: "delete",
            confirmDestructive: true,
            onConfirm: async () => {
                await deleteAccount(user?.phoneNumber || '');
                signOut();
                try {
                    sessionStorage.removeItem("zien_onboarding");
                } catch {
                    // storage unavailable
                }
                router.replace("/");
            },
        });
    };

    if (!mounted) {
        return <div style={{ minHeight: "100vh", backgroundColor: "var(--color-bg)" }} />;
    }

    const ease = [0.25, 0.46, 0.45, 0.94] as const;

    return (
        <AuthGuard requireAuth>
        <div style={{
            minHeight: "100dvh",
            backgroundColor: "var(--color-bg)",
            width: "100%",
            maxWidth: "960px",
            margin: "0 auto",
            padding: isMobile ? "32px 16px 80px 16px" : "48px 24px 80px 24px",
        }}>
            {/* Header */}
            <motion.div
                initial={foldLanding ? { opacity: 1, y: 0 } : { opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={foldLanding ? { duration: 0 } : { duration: 0.5, ease }}
                style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    marginBottom: isMobile ? "32px" : "48px",
                }}
            >
                <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                    <ZienLogo size={32} style={S.cream} />
                    <div>
                        <div style={{
                            ...S.serifDisplay,
                            fontSize: "16px",
                            color: "var(--color-cream)",
                            lineHeight: 1.2,
                        }}>
                            zien
                        </div>
                        {name && (
                            <div style={{
                                ...S.mono,
                                fontSize: "10px",
                                color: "var(--color-text-muted)",
                                letterSpacing: "0.05em",
                                marginTop: "2px",
                            }}>
                                {name}&apos;s chronicle
                            </div>
                        )}
                    </div>
                </div>
                <button
                    onClick={() => setShowSettings(!showSettings)}
                    style={{
                        background: "none",
                        border: "none",
                        cursor: "pointer",
                        color: showSettings ? "var(--color-cream)" : "var(--color-text-secondary)",
                        padding: "8px",
                        display: "flex",
                        alignItems: "center",
                        transition: "color 0.2s ease",
                    }}
                >
                    <Settings size={18} />
                </button>
            </motion.div>

            {/* Settings panel (slides down) */}
            {showSettings && (
                <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.3, ease }}
                    style={{
                        marginBottom: "32px",
                        border: "2px solid var(--color-border)",
                        borderRadius: "var(--radius-md, 3px)",
                        padding: "24px",
                        overflow: "hidden",
                    }}
                >
                    <h3 style={{
                        ...S.mono,
                        fontSize: "10px",
                        color: "var(--color-text-muted)",
                        letterSpacing: "0.1em",
                        marginBottom: "20px",
                        margin: 0,
                        marginBlockEnd: "20px",
                    }}>
                        Settings
                    </h3>

                    {/* Name */}
                    <div style={{ marginBottom: "16px" }}>
                        <label style={{ ...S.mono, fontSize: "10px", color: "var(--color-text-secondary)", letterSpacing: "0.05em", display: "block", marginBottom: "6px" }}>
                            Name
                        </label>
                        {editingName ? (
                            <div style={{ display: "flex", gap: "8px" }}>
                                <input
                                    value={nameValue}
                                    onChange={e => setNameValue(e.target.value)}
                                    style={{
                                        flex: 1,
                                        ...S.sans,
                                        fontSize: "14px",
                                        color: "var(--color-cream)",
                                        backgroundColor: "var(--color-surface)",
                                        border: "1px solid var(--color-border)",
                                        borderRadius: "var(--radius-md, 3px)",
                                        padding: "8px 12px",
                                        outline: "none",
                                    }}
                                    autoFocus
                                />
                                <button
                                    onClick={() => { setEditingName(false); updateUser({ name: nameValue }); }}
                                    style={{
                                        ...S.mono, fontSize: "10px", color: "var(--color-sage)", background: "none", border: "none", cursor: "pointer", padding: "8px",
                                    }}
                                >
                                    Save
                                </button>
                            </div>
                        ) : (
                            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                                <span style={{ ...S.sans, fontSize: "14px", color: "var(--color-cream)" }}>
                                    {nameValue || "Not set"}
                                </span>
                                <button
                                    onClick={() => setEditingName(true)}
                                    style={{ ...S.mono, fontSize: "10px", color: "var(--color-sage)", background: "none", border: "none", cursor: "pointer", padding: "8px" }}
                                >
                                    edit
                                </button>
                            </div>
                        )}
                    </div>

                    {/* Pronunciation */}
                    <div style={{ marginBottom: "24px" }}>
                        <label style={{ ...S.mono, fontSize: "10px", color: "var(--color-text-secondary)", letterSpacing: "0.05em", display: "block", marginBottom: "6px" }}>
                            Name pronunciation
                        </label>
                        {editingPronunciation ? (
                            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                                <input
                                    type="text"
                                    value={pronunciationValue}
                                    onChange={e => setPronunciationValue(e.target.value)}
                                    onKeyDown={e => { if (e.key === 'Enter') { setEditingPronunciation(false); updateUser({ pronunciation: pronunciationValue }); } }}
                                    style={{
                                        flex: 1,
                                        ...S.sans,
                                        fontSize: "14px",
                                        color: "var(--color-cream)",
                                        backgroundColor: "var(--color-surface)",
                                        border: "1px solid var(--color-border)",
                                        borderRadius: "var(--radius-md, 3px)",
                                        padding: "8px 12px",
                                        outline: "none",
                                    }}
                                    autoFocus
                                />
                                <button
                                    onClick={() => { setEditingPronunciation(false); updateUser({ pronunciation: pronunciationValue }); }}
                                    style={{
                                        ...S.mono, fontSize: "10px", color: "var(--color-sage)", background: "none", border: "none", cursor: "pointer", padding: "8px",
                                    }}
                                >
                                    Save
                                </button>
                            </div>
                        ) : (
                            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                                <span style={{ ...S.sans, fontSize: "14px", color: "var(--color-cream)" }}>
                                    {pronunciationValue || "Not set"}
                                </span>
                                <button
                                    onClick={() => setEditingPronunciation(true)}
                                    style={{ ...S.mono, fontSize: "10px", color: "var(--color-sage)", background: "none", border: "none", cursor: "pointer", padding: "8px" }}
                                >
                                    edit
                                </button>
                            </div>
                        )}
                    </div>

                    {/* Danger zone */}
                    <div style={{ borderTop: "1px solid var(--color-border-subtle)", paddingTop: "16px", display: "flex", gap: "16px", justifyContent: "space-between" }}>
                        <button
                            onClick={handleSignOut}
                            style={{
                                ...S.mono, fontSize: "10px", color: "var(--color-text-secondary)",
                                background: "none", border: "none", cursor: "pointer",
                                display: "flex", alignItems: "center", gap: "6px", padding: "8px 0",
                            }}
                        >
                            <LogOut size={12} /> Sign out
                        </button>
                        <button
                            onClick={handleDeleteAccount}
                            style={{
                                ...S.mono, fontSize: "10px", color: "var(--color-error)",
                                background: "none", border: "none", cursor: "pointer",
                                display: "flex", alignItems: "center", gap: "6px", padding: "8px 0",
                            }}
                        >
                            <Trash2 size={12} /> Delete account
                        </button>
                    </div>
                </motion.div>
            )}

            {/* Main content */}
            <div style={{
                display: isMobile ? "flex" : "flex",
                flexDirection: isMobile ? "column" : "row",
                gap: isMobile ? "32px" : "48px",
                alignItems: "flex-start",
            }}>
                {/* Chronicle Calendar */}
                <motion.div
                    initial={foldLanding ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={foldLanding ? { duration: 0 } : { delay: 0.15, duration: 0.6, ease }}
                    style={{
                        flex: isMobile ? undefined : "1 1 55%",
                        minWidth: 0,
                        width: isMobile ? "100%" : undefined,
                    }}
                >
                    <ChronicleCalendar
                        onDayClick={handleDayClick}
                        compact={isMobile}
                        pulseDate={foldLanding ? todayStr : undefined}
                        skipEntrance={foldLanding}
                    />
                </motion.div>

                {/* Settings cards column */}
                <motion.div
                    initial={foldLanding ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={foldLanding ? { duration: 0 } : { delay: 0.3, duration: 0.6, ease }}
                    style={{
                        flex: isMobile ? undefined : "1 1 45%",
                        minWidth: 0,
                        display: "flex",
                        flexDirection: "column",
                        gap: "16px",
                        width: isMobile ? "100%" : undefined,
                    }}
                >
                    {/* Daily prompt or to-do */}
                    <DailyPromptCard />

                    {/* This Week card */}
                    <ThisWeekCard />

                    {/* Empty state hint for new users */}
                    <StandardCard
                        title="Your chronicle"
                        description="Each day you call, a new page is added to your chronicle. Over time, patterns emerge."
                    />
                </motion.div>
            </div>
        </div>

            {/* Fold+Stamp animation overlay (from /processing → /home) */}
            {showFoldAnimation && (
                <FoldStampAnimation
                    rating={todayRating}
                    date={todayStr}
                    isMobile={isMobile}
                    startDelay={200}
                    onComplete={() => {
                        setShowFoldAnimation(false);
                        setFoldLanding(true);
                    }}
                />
            )}
        </AuthGuard>
    );
}

// ── Daily Prompt Card ────────────────────────────────────────────────────────
interface TodoItem {
    id: string;
    text: string;
    completed: boolean;
}

function getTodayKey(): string {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function DailyPromptCard() {
    const router = useRouter();
    const { openTodoDrawer } = useTodoDrawer();
    const [calledToday, setCalledToday] = useState(false);
    const [todos, setTodosState] = useState<TodoItem[]>([]);

    useEffect(() => {
        async function load() {
            const key = getTodayKey();
            const status = await getCallStatus(key);
            setCalledToday(status.completed);
            const items = await getTodos(key);
            setTodosState(items);
        }
        load();
    }, []);

    const toggleTodo = (id: string) => {
        setTodosState(prev => {
            const item = prev.find(t => t.id === id);
            if (!item) return prev;
            const newCompleted = !item.completed;
            const next = prev.map(t => t.id === id ? { ...t, completed: newCompleted } : t);
            updateTodo(getTodayKey(), id, { completed: newCompleted });
            return next;
        });
    };

    const handleTodoSave = async (items: TodoItem[]) => {
        await setTodos(getTodayKey(), items);
        setTodosState(items);
    };

    // placeholder hook: start a reflection call
    const handleStartReflection = () => {
        try { sessionStorage.setItem('zien_processing_referrer', '/home'); } catch { /* unavailable */ }
        router.push('/processing');
    };

    if (!calledToday) {
        return (
            <StandardCard
                title="Today's reflection"
                description="You haven't checked in yet today. A 5-minute call is all it takes."
            >
                <div style={{ marginTop: "12px" }}>
                    <Button variant="primary" size="sm" onClick={handleStartReflection}>
                        <Phone size={14} />
                        Start reflection
                    </Button>
                </div>
            </StandardCard>
        );
    }

    if (todos.length === 0) {
        return (
            <StandardCard
                title="Today's to-do"
                description="No tasks extracted today. Check back after your next call."
            />
        );
    }

    return (
        <StandardCard title="Today's to-do">
            <div style={{ display: "flex", justifyContent: "flex-end", marginTop: "-4px", marginBottom: "4px" }}>
                <button
                    onClick={() => openTodoDrawer({ items: todos, onSave: handleTodoSave })}
                    style={{ ...S.mono, fontSize: "10px", color: "var(--color-sage)", background: "none", border: "none", cursor: "pointer", padding: "4px 0" }}
                >
                    edit
                </button>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                {todos.map(todo => (
                    <Checkbox
                        key={todo.id}
                        id={todo.id}
                        label={todo.text}
                        checked={todo.completed}
                        onChange={() => toggleTodo(todo.id)}
                    />
                ))}
            </div>
        </StandardCard>
    );
}

// ── This Week Card ──────────────────────────────────────────────────────────────
function ThisWeekCard() {
    const today = new Date();
    const dayOfWeek = today.getDay();
    // Monday = 0 through Sunday = 6
    const adjustedDay = dayOfWeek === 0 ? 6 : dayOfWeek - 1;
    const daysElapsed = adjustedDay + 1;

    // Mock: ~70% completion rate
    const completedDays = Math.max(1, Math.floor(daysElapsed * 0.7));

    return (
        <StandardCard
            title="This Week"
            description={`${completedDays} of ${daysElapsed} day${daysElapsed !== 1 ? 's' : ''} chronicled so far.`}
        >
            {/* Mini progress bar */}
            <div style={{
                display: "flex",
                gap: "4px",
                marginTop: "4px",
                marginBottom: "8px",
            }}>
                {Array.from({ length: 7 }, (_, i) => (
                    <div key={i} style={{
                        flex: 1,
                        height: "3px",
                        borderRadius: "var(--radius-full)",
                        backgroundColor: i < completedDays
                            ? "var(--color-sage)"
                            : i < daysElapsed
                                ? "var(--color-error)"
                                : "var(--color-border)",
                        transition: "background-color 0.3s ease",
                    }} />
                ))}
            </div>
        </StandardCard>
    );
}
