import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
import React from 'react';
import { Modal, ModalConfig } from '@/components/ui/Modal';

const defaultConfig: ModalConfig = {
    title: 'Confirm action',
    body: 'Are you sure you want to proceed?',
    onConfirm: vi.fn(),
};

describe('Modal', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it('renders nothing when config is null', () => {
        render(<Modal config={null} onClose={vi.fn()} />);
        expect(screen.queryByText('Confirm action')).toBeNull();
    });

    it('renders title and body when open', () => {
        render(<Modal config={defaultConfig} onClose={vi.fn()} />);
        expect(screen.getByText('Confirm action')).toBeInTheDocument();
        expect(screen.getByText('Are you sure you want to proceed?')).toBeInTheDocument();
    });

    it('renders default "confirm" label when confirmLabel is not set', () => {
        render(<Modal config={defaultConfig} onClose={vi.fn()} />);
        expect(screen.getByText('confirm')).toBeInTheDocument();
    });

    it('renders custom confirmLabel', () => {
        const config = { ...defaultConfig, confirmLabel: 'delete' };
        render(<Modal config={config} onClose={vi.fn()} />);
        expect(screen.getByText('delete')).toBeInTheDocument();
    });

    it('calls onClose when cancel is clicked', () => {
        const onClose = vi.fn();
        render(<Modal config={defaultConfig} onClose={onClose} />);
        fireEvent.click(screen.getByText('cancel'));
        expect(onClose).toHaveBeenCalledOnce();
    });

    it('calls onConfirm and then onClose when confirm button is clicked', async () => {
        const onConfirm = vi.fn().mockResolvedValue(undefined);
        const onClose = vi.fn();
        const config = { ...defaultConfig, onConfirm };
        render(<Modal config={config} onClose={onClose} />);
        await act(async () => {
            fireEvent.click(screen.getByText('confirm'));
        });
        expect(onConfirm).toHaveBeenCalledOnce();
        expect(onClose).toHaveBeenCalledOnce();
    });

    it('calls onClose when Escape key is pressed', () => {
        const onClose = vi.fn();
        render(<Modal config={defaultConfig} onClose={onClose} />);
        fireEvent.keyDown(window, { key: 'Escape' });
        expect(onClose).toHaveBeenCalledOnce();
    });

    it('does not call onClose on Escape when modal is closed', () => {
        const onClose = vi.fn();
        render(<Modal config={null} onClose={onClose} />);
        fireEvent.keyDown(window, { key: 'Escape' });
        expect(onClose).not.toHaveBeenCalled();
    });

    it('calls onClose when backdrop is clicked', () => {
        const onClose = vi.fn();
        render(<Modal config={defaultConfig} onClose={onClose} />);
        // The backdrop is the first motion.div — click it directly
        const backdrop = document.querySelector('[style*="rgba(0, 0, 0"]') as HTMLElement;
        if (backdrop) fireEvent.click(backdrop);
        expect(onClose).toHaveBeenCalled();
    });
});
