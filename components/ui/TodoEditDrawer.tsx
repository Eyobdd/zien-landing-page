'use client';

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Trash2, Plus } from "lucide-react";
import { S } from "@/lib/styles";

export type TodoItem = { id: string; text: string; completed: boolean };

interface Props {
    isOpen: boolean;
    items: TodoItem[];
    onSave: (items: TodoItem[]) => void;
    onClose: () => void;
}

const ease = [0.25, 0.46, 0.45, 0.94] as const;

export function TodoEditDrawer({ isOpen, items, onSave, onClose }: Props) {
    const [draft, setDraft] = useState<TodoItem[]>([]);
    const [hoveredId, setHoveredId] = useState<string | null>(null);

    useEffect(() => {
        if (isOpen) setDraft([...items]);
    }, [isOpen]); // eslint-disable-line react-hooks/exhaustive-deps

    const save = () => { onSave(draft); onClose(); };
    const cancel = () => onClose();

    const update = (id: string, text: string) =>
        setDraft(prev => prev.map(it => it.id === id ? { ...it, text } : it));

    const remove = (id: string) =>
        setDraft(prev => prev.filter(it => it.id !== id));

    const add = () =>
        setDraft(prev => [...prev, { id: `todo-${Date.now()}`, text: "", completed: false }]);

    return (
        <AnimatePresence>
            {isOpen && (
                <>
                    {/* Backdrop — click to cancel */}
                    <motion.div
                        key="drawer-backdrop"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.3, ease }}
                        onClick={cancel}
                        style={{
                            position: "fixed", inset: 0,
                            backgroundColor: "rgba(0, 0, 0, 0.4)",
                            zIndex: 99,
                        }}
                    />

                    {/* Drawer */}
                    <motion.div
                        key="drawer-panel"
                        initial={{ x: "100%" }}
                        animate={{ x: 0 }}
                        exit={{ x: "100%" }}
                        transition={{ duration: 0.3, ease }}
                        style={{
                            position: "fixed", top: 0, right: 0, bottom: 0,
                            width: "min(320px, calc(100vw - 32px))",
                            backgroundColor: "var(--color-bg)",
                            borderLeft: "2px solid var(--color-border)",
                            borderRadius: "var(--radius-md, 3px) 0 0 var(--radius-md, 3px)",
                            zIndex: 100,
                            padding: "24px",
                            display: "flex",
                            flexDirection: "column",
                            gap: "0",
                            overflowY: "auto",
                        }}
                    >
                        {/* Header */}
                        <div style={{ marginBottom: "20px" }}>
                            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                                <span style={{ ...S.mono, fontSize: "10px", color: "var(--color-text-secondary)", textTransform: "uppercase", letterSpacing: "0.1em" }}>
                                    to-do list
                                </span>
                                <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                                    <button onClick={cancel} style={{ ...S.mono, fontSize: "10px", color: "var(--color-text-secondary)", background: "none", border: "none", cursor: "pointer", padding: "4px 0" }}>
                                        cancel
                                    </button>
                                    <button onClick={save} style={{ ...S.mono, fontSize: "10px", color: "var(--color-sage)", background: "none", border: "none", cursor: "pointer", padding: "4px 0" }}>
                                        save
                                    </button>
                                </div>
                            </div>
                        </div>

                        {/* Divider */}
                        <div style={{ height: "1px", backgroundColor: "var(--color-border-subtle)", marginBottom: "24px" }} />

                        {/* Items */}
                        <div style={{ display: "flex", flexDirection: "column", gap: "0", marginBottom: "24px" }}>
                            {draft.map(item => (
                                <div
                                    key={item.id}
                                    onMouseEnter={() => setHoveredId(item.id)}
                                    onMouseLeave={() => setHoveredId(null)}
                                    style={{
                                        display: "flex",
                                        alignItems: "center",
                                        gap: "10px",
                                        padding: "4px 0",
                                    }}
                                >
                                    {/* ↳ journal bullet */}
                                    <span style={{
                                        ...S.mono,
                                        fontSize: "13px",
                                        color: "var(--color-sage)",
                                        opacity: 0.5,
                                        flexShrink: 0,
                                        userSelect: "none",
                                        lineHeight: 1,
                                        paddingBottom: "2px",
                                    }}>
                                        ↳
                                    </span>

                                    {/* Ruled input */}
                                    <input
                                        value={item.text}
                                        onChange={e => update(item.id, e.target.value)}
                                        placeholder=""
                                        style={{
                                            flex: 1,
                                            ...S.sans,
                                            fontSize: "14px",
                                            color: "var(--color-cream)",
                                            backgroundColor: "transparent",
                                            border: "none",
                                            borderBottom: "1px solid var(--color-border-subtle)",
                                            borderRadius: 0,
                                            padding: "6px 0",
                                            outline: "none",
                                        }}
                                    />

                                    {/* Hover-only trash icon */}
                                    <button
                                        onClick={() => remove(item.id)}
                                        style={{
                                            background: "none",
                                            border: "none",
                                            cursor: "pointer",
                                            color: "var(--color-text-muted)",
                                            padding: "4px",
                                            display: "flex",
                                            alignItems: "center",
                                            flexShrink: 0,
                                            opacity: hoveredId === item.id ? 0.6 : 0,
                                            transition: "opacity 0.15s ease",
                                        }}
                                        aria-label="Remove task"
                                    >
                                        <Trash2 size={12} />
                                    </button>
                                </div>
                            ))}
                        </div>

                        {/* Add task */}
                        <button
                            onClick={add}
                            style={{
                                ...S.mono,
                                fontSize: "10px",
                                color: "var(--color-text-muted)",
                                background: "none",
                                border: "none",
                                cursor: "pointer",
                                padding: "4px 0",
                                display: "flex",
                                alignItems: "center",
                                gap: "6px",
                                letterSpacing: "0.05em",
                                alignSelf: "flex-start",
                                opacity: 0.5,
                            }}
                        >
                            <Plus size={11} /> add task
                        </button>
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
}
