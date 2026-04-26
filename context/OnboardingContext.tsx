'use client';

import React, { createContext, useContext, useState, useCallback } from "react";

export interface TranscriptEntry {
    question: string;
    answer: string;
}

export interface TodoItem {
    id: string;
    text: string;
    completed: boolean;
}

interface OnboardingState {
    name: string;
    pronunciation: string;
    phoneNumber: string;
    phoneVerified: boolean;
    callCompleted: boolean;
    transcript: TranscriptEntry[] | null;
    todoItems: TodoItem[] | null;
    step: number;
}

interface OnboardingContextType extends OnboardingState {
    setName: (name: string) => void;
    setPronunciation: (p: string) => void;
    setPhoneNumber: (phone: string) => void;
    setPhoneVerified: (v: boolean) => void;
    setCallCompleted: (v: boolean) => void;
    setTranscript: (t: TranscriptEntry[]) => void;
    setTodoItems: (items: TodoItem[]) => void;
    toggleTodo: (id: string) => void;
    setStep: (step: number | ((s: number) => number)) => void;
    resetOnboarding: () => void;
}

const defaultState: OnboardingState = {
    name: "",
    pronunciation: "",
    phoneNumber: "",
    phoneVerified: false,
    callCompleted: false,
    transcript: null,
    todoItems: null,
    step: 1,
};

const OnboardingContext = createContext<OnboardingContextType | null>(null);

export function OnboardingProvider({ children }: { children: React.ReactNode }) {
    const [state, setState] = useState<OnboardingState>(defaultState);

    // Onboarding state is intentionally NOT persisted to sessionStorage.
    // Every visit to /onboarding starts fresh. State lives only in React
    // context during the current session and is preserved as the user
    // navigates back/forward between screens within the flow.

    const setName = useCallback((name: string) => setState(s => ({ ...s, name })), []);
    const setPronunciation = useCallback((pronunciation: string) => setState(s => ({ ...s, pronunciation })), []);
    const setPhoneNumber = useCallback((phoneNumber: string) => setState(s => ({ ...s, phoneNumber })), []);
    const setPhoneVerified = useCallback((phoneVerified: boolean) => setState(s => ({ ...s, phoneVerified })), []);
    const setCallCompleted = useCallback((callCompleted: boolean) => setState(s => ({ ...s, callCompleted })), []);
    const setTranscript = useCallback((transcript: TranscriptEntry[]) => setState(s => ({ ...s, transcript })), []);
    const setTodoItems = useCallback((todoItems: TodoItem[]) => setState(s => ({ ...s, todoItems })), []);
    const toggleTodo = useCallback((id: string) => {
        setState(s => ({
            ...s,
            todoItems: s.todoItems?.map(item =>
                item.id === id ? { ...item, completed: !item.completed } : item
            ) ?? null,
        }));
    }, []);

    const setStep = useCallback((step: number | ((s: number) => number)) => {
        setState(s => {
            const nextStep = typeof step === 'function' ? step(s.step) : step;
            // Bound step between 1 and 11
            const boundedStep = Math.max(1, Math.min(11, nextStep));
            return { ...s, step: boundedStep };
        });
    }, []);

    const resetOnboarding = useCallback(() => {
        setState(defaultState);
    }, []);

    return (
        <OnboardingContext.Provider value={{
            ...state,
            setName, setPronunciation, setPhoneNumber,
            setPhoneVerified, setCallCompleted, setTranscript, setTodoItems, toggleTodo,
            setStep, resetOnboarding
        }}>
            {children}
        </OnboardingContext.Provider>
    );
}

export function useOnboarding() {
    const ctx = useContext(OnboardingContext);
    if (!ctx) throw new Error("useOnboarding must be used within OnboardingProvider");
    return ctx;
}
