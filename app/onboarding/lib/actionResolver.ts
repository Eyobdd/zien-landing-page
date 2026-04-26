// ── Screen behaviour metadata ────────────────────────────────────────────────
// Single source of truth: every step maps to exactly one behaviour type.
export type ScreenKind = 'typewriter' | 'narrative' | 'form' | 'start-call';

export const SCREEN_KIND: Record<number, ScreenKind> = {
    1: 'typewriter',
    2: 'typewriter',
    3: 'typewriter',
    4: 'narrative',
    5: 'form',
    6: 'form',
    7: 'typewriter',
    8: 'typewriter',
    9: 'form',
    10: 'form',
    11: 'start-call',
};

// Derived sets (computed once, used for UI decisions like showing Continue button)
export const CONTINUE_BUTTON_SCREENS = new Set(
    Object.entries(SCREEN_KIND)
        .filter(([, kind]) => kind === 'typewriter' || kind === 'narrative')
        .map(([step]) => Number(step))
);

// ── Pure action resolver ─────────────────────────────────────────────────────
export type ContinueAction = 'skip-typewriter' | 'skip-animations' | 'advance' | 'submit' | 'start-call' | 'noop';

export function resolveContinueAction(
    step: number,
    skipAnimation: boolean,
    typewriterAllComplete: boolean,
    animationComplete: boolean = false,
): ContinueAction {
    const kind = SCREEN_KIND[step] ?? 'narrative';

    // Phase 1: animations still playing → skip them
    if (!skipAnimation && !animationComplete) {
        // Typewriter screens: first skip the typewriter text, then skip fade animations
        if (kind === 'typewriter' && !typewriterAllComplete) {
            return 'skip-typewriter';
        }
        return 'skip-animations';
    }

    // Phase 2: animations complete or skipped → advance / submit / start call
    switch (kind) {
        case 'typewriter':
        case 'narrative':
            return 'advance';
        case 'form':
            return 'submit';
        case 'start-call':
            return 'start-call';
        default:
            return 'noop';
    }
}
