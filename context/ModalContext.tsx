'use client';

import React, { createContext, useContext, useState, useCallback } from "react";
import { Modal, ModalConfig } from "@/components/ui/Modal";

interface ModalContextValue {
    showModal: (config: ModalConfig) => void;
}

const ModalContext = createContext<ModalContextValue | null>(null);

export function ModalProvider({ children }: { children: React.ReactNode }) {
    const [config, setConfig] = useState<ModalConfig | null>(null);

    const showModal = useCallback((cfg: ModalConfig) => {
        setConfig(cfg);
    }, []);

    const close = useCallback(() => {
        setConfig(null);
    }, []);

    return (
        <ModalContext.Provider value={{ showModal }}>
            {children}
            <Modal config={config} onClose={close} />
        </ModalContext.Provider>
    );
}

export function useModal(): ModalContextValue {
    const ctx = useContext(ModalContext);
    if (!ctx) throw new Error("useModal must be used within a ModalProvider");
    return ctx;
}
