'use client';

import React, { createContext, useContext, useState, useCallback } from "react";
import { TodoEditDrawer, TodoItem } from "@/components/ui/TodoEditDrawer";

interface DrawerConfig {
    items: TodoItem[];
    onSave: (items: TodoItem[]) => void;
}

interface TodoDrawerContextValue {
    openTodoDrawer: (config: DrawerConfig) => void;
}

const TodoDrawerContext = createContext<TodoDrawerContextValue | null>(null);

export function TodoDrawerProvider({ children }: { children: React.ReactNode }) {
    const [isOpen, setIsOpen] = useState(false);
    const [config, setConfig] = useState<DrawerConfig | null>(null);

    const openTodoDrawer = useCallback((cfg: DrawerConfig) => {
        setConfig(cfg);
        setIsOpen(true);
    }, []);

    const close = useCallback(() => {
        setIsOpen(false);
    }, []);

    return (
        <TodoDrawerContext.Provider value={{ openTodoDrawer }}>
            {children}
            <TodoEditDrawer
                isOpen={isOpen}
                items={config?.items ?? []}
                onSave={config?.onSave ?? (() => {})}
                onClose={close}
            />
        </TodoDrawerContext.Provider>
    );
}

export function useTodoDrawer(): TodoDrawerContextValue {
    const ctx = useContext(TodoDrawerContext);
    if (!ctx) throw new Error("useTodoDrawer must be used within a TodoDrawerProvider");
    return ctx;
}
