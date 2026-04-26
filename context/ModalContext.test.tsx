import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
import React from 'react';
import { ModalProvider, useModal } from '@/context/ModalContext';

function ShowModalButton({ title = 'Test modal', body = 'Body text', onConfirm = vi.fn() } = {}) {
    const { showModal } = useModal();
    return (
        <button onClick={() => showModal({ title, body, onConfirm })}>
            Open Modal
        </button>
    );
}

describe('ModalContext', () => {
    it('throws when useModal is used outside provider', () => {
        const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
        expect(() => render(<ShowModalButton />)).toThrow('useModal must be used within a ModalProvider');
        spy.mockRestore();
    });

    it('provides showModal function to children', () => {
        render(
            <ModalProvider>
                <ShowModalButton />
            </ModalProvider>,
        );
        expect(screen.getByText('Open Modal')).toBeInTheDocument();
    });

    it('opens the modal when showModal is called', () => {
        render(
            <ModalProvider>
                <ShowModalButton />
            </ModalProvider>,
        );
        fireEvent.click(screen.getByText('Open Modal'));
        expect(screen.getByText('Test modal')).toBeInTheDocument();
        expect(screen.getByText('Body text')).toBeInTheDocument();
    });

    it('closes modal when cancel is clicked', () => {
        render(
            <ModalProvider>
                <ShowModalButton />
            </ModalProvider>,
        );
        fireEvent.click(screen.getByText('Open Modal'));
        expect(screen.getByText('Test modal')).toBeInTheDocument();
        fireEvent.click(screen.getByText('cancel'));
        expect(screen.queryByText('Test modal')).toBeNull();
    });

    it('calls onConfirm and closes when confirm is clicked', async () => {
        const onConfirm = vi.fn().mockResolvedValue(undefined);
        render(
            <ModalProvider>
                <ShowModalButton onConfirm={onConfirm} />
            </ModalProvider>,
        );
        fireEvent.click(screen.getByText('Open Modal'));
        await act(async () => {
            fireEvent.click(screen.getByText('confirm'));
        });
        expect(onConfirm).toHaveBeenCalledOnce();
        expect(screen.queryByText('Test modal')).toBeNull();
    });
});
