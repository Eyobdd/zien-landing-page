# Zien — Architecture & Code-Quality Review

**Date:** 2026-03-01  
**Scope:** All source files under `app/`, `components/`, `context/`, `hooks/`

---

## 1. File Role & Boundaries

| File | Role | Verdict |
|------|------|---------|
| `app/page.tsx` | Root redirect → `/onboarding` | ✅ **Keep as-is.** Clean single-responsibility. |
| `app/layout.tsx` | Root layout: fonts, metadata, `OnboardingProvider` | ✅ **Keep as-is.** Provider at root is correct. |
| `app/onboarding/layout.tsx` | Centering wrapper for onboarding screens | ✅ **Keep as-is.** Simple presentational shell. |
| `app/onboarding/page.tsx` | 11-screen step machine, skip policy, global Enter handler | ⚠️ **High concern — see §6.1 and §6.6** |
| `app/processing/page.tsx` | Phased loading simulation + data fetch | ⚠️ **Low concern — see §6.3** |
| `app/zien/page.tsx` | Narrative animation hub, cards, CTAs | ⚠️ **Medium concern — see §6.7** |
| `app/zien/transcript/page.tsx` | Full Q&A transcript display | ✅ **Keep as-is.** |
| `context/OnboardingContext.tsx` | Global onboarding state + sessionStorage persistence | ⚠️ **Medium concern — see §6.2** |
| `hooks/useCall.ts` | Placeholder call initiation | ✅ Placeholder is fine for prototype. |
| `hooks/usePhoneVerification.ts` | Placeholder SMS send/verify | ✅ Placeholder is fine for prototype. |
| `hooks/useProcessing.ts` | Placeholder data fetch with hardcoded results | ✅ Placeholder is fine for prototype. |
| `components/NavigationGate.tsx` | Route-conditional nav bar rendering | ✅ **Keep as-is.** |
| `components/NavigationBar.tsx` | Floating nav bar + action portal | ⚠️ **Low concern — see §6.5** |
| `components/AnimatedLogo.tsx` | SVG logo with CSS animation classes | ✅ **Keep as-is.** |
| `components/ZienLogo.tsx` | Static SVG logo | ✅ **Keep as-is.** |
| `components/ui/Button.tsx` | Multi-variant button with hover states | ✅ Sound. |
| `components/ui/Input.tsx` | Minimal/standard input with label/hint/error | ✅ Sound. |
| `components/ui/PhoneInput.tsx` | Country code selector + phone input | ✅ Sound. |
| `components/ui/PinInput.tsx` | Multi-digit verification input | ✅ Sound. |
| `components/ui/TypewriterText.tsx` | Character-by-character reveal with imperative skip | ✅ Sound. |
| `components/ui/Card.tsx` | Styled card with rating-based colors | ✅ **Keep as-is.** |
| `components/ui/Checkbox.tsx` | Animated checkbox with label | ✅ **Keep as-is.** |
| `components/ui/Toast.tsx` | Transient message overlay | ✅ **Keep as-is.** |

---

## 2. Data / State Flow

```
sessionStorage("zien_onboarding")
        ↕ (restore on mount / save on change)
  OnboardingContext (step, name, phone, transcript, todoItems, …)
        ↓
  OnboardingPage ──→ ProcessingPage ──→ ZienHubPage
  (step 1–11)        (fetch results)    (display results)
```

### Findings

| Severity | Finding | Evidence | Impact | Remediation |
|----------|---------|----------|--------|-------------|
| **Medium** | State persistence uses `sessionStorage` only — no server-side backup. Tab close = data loss. | `context/OnboardingContext.tsx:57` | Users lose progress on tab close. Acceptable for prototype, not for production. | Add backend persistence or `localStorage` fallback before GA. |
| **Low** | `setStep` accepts both `number` and `(prev) => number` — unusual API surface. | `context/OnboardingContext.tsx:103-110` | Works but non-standard for a simple stepper. | Consider splitting into `nextStep()`/`prevStep()` helpers for clarity. |
| **Low** | `toggleTodo` silently no-ops when `todoItems` is `null`. | `context/OnboardingContext.tsx:94-100` | Correct defensive behavior; no bug. | ✅ Keep as-is. |

---

## 3. Animation / Timing Model

### Onboarding (`app/onboarding/page.tsx`)

- **TypewriterText** uses per-character intervals with punctuation-aware pauses.
- **Fade animations** use Framer Motion's `initial`/`animate` with `skipAnimation` ternaries.
- **Skip policy** uses a pure action resolver (`resolveContinueAction`) as the baseline, but form-level Enter handlers can still bypass the intended skip-first flow on some steps.

| Severity | Finding | Evidence | Impact | Remediation |
|----------|---------|----------|--------|-------------|
| **High** | "Skip-first" Enter policy is bypassable on form screens because inputs have direct Enter-submit handlers. | `app/onboarding/page.tsx:241`, `app/onboarding/page.tsx:304`, `app/onboarding/page.tsx:444` vs global handler `app/onboarding/page.tsx:724-757` | Inconsistent keyboard UX: Enter can submit forms without first skipping animations. | Route Enter through `handleContinue`, or guard input-level Enter submits when `!skipAnimation`. |
| **Low** | Every screen component has 4–8 `skipAnimation ? X : Y` ternaries for delays/durations. | `app/onboarding/page.tsx:65-83` (Screen1) and all other screens | High visual noise in code; easy to introduce timing bugs. | Extract a `timing(skipAnimation, delay, duration)` helper or move timing config to a per-screen data object. |
| **Low** | `ContinuePrompt` delay of `0` when `skipAnimation=true` still starts a 7s infinite animation. | `app/onboarding/page.tsx:37-38` | Cosmetic: prompt appears instantly but still animates opacity. No UX impact. | ✅ Acceptable. |

### Zien Hub (`app/zien/page.tsx`)

- Phase machine: `center` → `sliding` → `final`, timer-driven.
- **Glide animation**: single `transform`-driven path, no layout reflow.
- Timing constants: `BEAT_INTERVAL=2200`, `INITIAL_DELAY=1000`, `SLIDE_DELAY=1400`, `SLIDE_DURATION=1000`, `REVEAL_DELAY=600`.

| Severity | Finding | Evidence | Impact | Remediation |
|----------|---------|----------|--------|-------------|
| **Medium** | `hasSeen` reads `sessionStorage` during render and immediately seeds state. | `app/zien/page.tsx:75-79` | Potential hydration/first-paint mismatch for returning users; can cause flicker. | Read storage in `useEffect` (or gate with `mounted`) before initializing animation phase. |
| **Low** | Cleanup uses local `timers` in the effect return; `timersRef` is assigned but never read. | `app/zien/page.tsx:85-105` | No functional bug, but the code path is misleading. | Remove `timersRef` or use it consistently for cleanup. |

### Processing (`app/processing/page.tsx`)

- Three phases driven by timer: initiating → calling → processing.
- Navigation triggered when both `resultsReady` and phase=`processing` are true.

| Severity | Finding | Evidence | Impact | Remediation |
|----------|---------|----------|--------|-------------|
| **Low** | If `fetchResults` rejects, the page hangs with no error UI. | `app/processing/page.tsx:42-53` | User stuck on processing screen forever. | Add `.catch()` error handling + retry or error display. |

---

## 4. Navigation / Routing Behavior

| Severity | Finding | Evidence | Impact | Remediation |
|----------|---------|----------|--------|-------------|
| **Low** | `NavigationGate` renders `NavigationBar` only on `/zien*` routes. Processing and onboarding have no nav bar — intentional. | `NavigationGate.tsx:8-12` | ✅ Correct per design. | Keep as-is. |
| **Low** | `NavigationBar` contains onboarding/processing conditions that are unreachable because `NavigationGate` only mounts it on `/zien*`. | `NavigationGate.tsx:13-17`, `NavigationBar.tsx:41-49` | Extra branches increase maintenance overhead and can mislead future edits. | Remove unreachable branches or centralize route rules in one config. |
| **Low** | Back button on `/zien/transcript` navigates to `/zien` via `router.push` not `router.back()`. | `NavigationBar.tsx:63` | Correct: avoids unexpected back-stack behavior. | ✅ Keep as-is. |
| **Low** | `NavigationBar` conditionally shows brand/back based on pathname string matching. | `NavigationBar.tsx:36-65` | Brittle if routes change. | Consider a route config object. Low priority. |

---

## 5. Reusability / Testability

| Severity | Finding | Evidence | Impact | Remediation |
|----------|---------|----------|--------|-------------|
| **High** | `app/onboarding/page.tsx` is an 858-line monolith containing 11 screen components, the action resolver, screen metadata, and the main page component — all in one file. | Full file | Hard to test individual screens, hard to navigate, high merge conflict risk. | **Split into:** `screens/Screen1.tsx`…`Screen11.tsx`, `lib/actionResolver.ts`, `lib/screenConfig.ts`. |
| **Medium** | Screen components receive `onNext` but don't always use it (handled globally via `handleContinue`). | e.g. `Screen4` receives `onNext` but never calls it. | Confusing API: prop suggests screen controls advancement, but global handler does. | Remove unused `onNext` from narrative screens, or standardize all screens to call `onNext`. |
| **Medium** | `S` style constants (font families, colors) are duplicated across `onboarding/page.tsx` and `zien/page.tsx`. | Both files define identical `S` object. | DRY violation. | Extract to `lib/styles.ts` or use CSS variables exclusively. |
| **Medium** | Several onboarding tests execute interactions with limited outcome assertions. | `test/app/onboarding.test.tsx` (interaction-heavy tests without post-action `expect`) | False confidence: regressions can pass silently. | Add assertions for step transitions, submit side effects, and route pushes. |
| **Low** | `visitedSteps` is tracked but never read. | `app/onboarding/page.tsx:664-670` | Dead state adds noise and cognitive load. | Remove it or wire it to a concrete behavior. |
| **Low** | `FloatingAction` portal in `NavigationBar.tsx` depends on DOM element `#action-slot` existing. | `NavigationBar.tsx:129-141` | Fragile portal pattern. Works but silent fail if slot missing. | ✅ Acceptable for current scale. |
| **Low** | `TypewriterText` imperative handle (`skip`, `isComplete`) is well-designed for parent control. | `TypewriterText.tsx:23-50` | ✅ Good pattern. | Keep as-is. |

---

## 6. Detailed Findings & Recommendations

### 6.1 — High: Onboarding Page Monolith

**Severity: High**

The `app/onboarding/page.tsx` file contains 858 lines with 11 screen components, the `resolveContinueAction` pure function, screen metadata constants, the `ContinuePrompt` component, and the main `OnboardingPage` component. This is the single biggest structural risk in the codebase.

**Impact:**
- Difficult to test individual screens in isolation.
- High cognitive load for developers.
- Every screen change touches the same file → merge conflicts.

**Recommended structure:**
```
app/onboarding/
  page.tsx              (main page, ~100 lines)
  screens/
    Screen1.tsx … Screen11.tsx
  lib/
    actionResolver.ts   (resolveContinueAction + SCREEN_KIND)
    screenConfig.ts     (screen metadata, timing constants)
  components/
    ContinuePrompt.tsx
```

### 6.2 — Medium: Context State Shape

**Severity: Medium**

`OnboardingContext` holds both transient UI state (`step`) and persistent domain data (`name`, `phoneNumber`, `transcript`, `todoItems`). These have different lifecycles.

**Impact:** All state changes trigger a full JSON serialization to `sessionStorage` (line 80). Frequent step changes serialize the entire state including transcript data.

**Remediation:** Split into `StepContext` (UI) and `UserDataContext` (domain), or add a debounced save.

### 6.3 — Low: Processing Page Error Handling

**Severity: Low**

`fetchResults()` is called in a `useEffect` with no `.catch()`. If the promise rejects, the `resultsReady` ref never becomes true, and the user is stuck.

**Remediation:** Add error state + retry button.

### 6.4 — Low: Inline Styles Everywhere

**Severity: Low**

The entire app uses inline `style={}` objects. No CSS modules, no Tailwind utility classes (despite Tailwind being installed). This makes:
- Responsive design harder (no media queries in inline styles).
- Pseudo-selectors impossible (`:hover`, `:focus-visible`).
- Bundle size slightly larger due to repeated style objects.

**Remediation:** Migrate to Tailwind classes or CSS modules. Low priority — inline styles work for prototype stage.

### 6.5 — Low: NavigationBar Complexity

**Severity: Low**

`NavigationGate` only mounts `NavigationBar` on `/zien*`, but `NavigationBar` still carries onboarding/processing conditional branches. Combined with pathname string matching and the `FloatingAction` portal, this adds avoidable complexity.

**Remediation:** Define a single route config and remove unreachable branches from `NavigationBar`.

### 6.6 — High: Skip-First Policy Still Inconsistent on Form Inputs

**Severity: High**

Although `resolveContinueAction` centralizes continue behavior, `Screen5`, `Screen6`, and `Screen9` each attach direct Enter handlers to input fields that can trigger submit actions before the global `window` Enter handler logic.

**Impact:**
- Enter behavior differs by focus target.
- Users can submit forms while animations are still playing, bypassing intended skip-first flow.

**Remediation:** Funnel Enter handling through `handleContinue` (or explicitly block input-level submit until `skipAnimation` is true).

### 6.7 — Medium: `/zien` Render-Time Storage Read

**Severity: Medium**

`hasSeen` is read from `sessionStorage` during render and immediately used to initialize `revealStage`, `phase`, and `showExtras`.

**Impact:** Can introduce first-paint mismatch/flicker for returning users and complicates hydration consistency.

**Remediation:** Read `HAS_SEEN_KEY` in `useEffect` (or behind a mounted gate), then initialize phase state.

### 6.8 — Medium: Unhandled Async Rejections in Onboarding

**Severity: Medium**

`sendCode`, `verifyCode`, and `initiateCall` are awaited without `try/catch/finally` handling.

**Impact:** Any rejected promise can leave loading state stuck and block user progress.

**Remediation:** Add `try/catch/finally`, show error feedback (toast/message), and provide retry actions.

### 6.9 — Medium: Test Assertion Density

**Severity: Medium**

The onboarding test suite covers many interactions, but several tests trigger flow actions without asserting post-conditions.

**Impact:** Regressions can pass tests unnoticed.

**Remediation:** Add explicit assertions for step transitions, disabled/enabled submit paths, and navigation side effects.

---

## 7. Summary

| Category | Critical | High | Medium | Low | Keep As-Is |
|----------|----------|------|--------|-----|------------|
| File boundaries | 0 | 1 | 2 | 1 | 19 |
| Data/state flow | 0 | 0 | 1 | 2 | 1 |
| Animation/timing | 0 | 1 | 1 | 4 | 0 |
| Navigation | 0 | 0 | 0 | 4 | 0 |
| Reusability/testability | 0 | 1 | 3 | 2 | 1 |
| **Total** | **0** | **3** | **7** | **13** | **21** |

### Priority Actions

1. **Fix Enter skip-policy inconsistency on form screens** — route all Enter through `handleContinue` or guard input-level submits when `!skipAnimation` (High)
2. **Split onboarding page monolith** into per-screen files + shared config (High)
3. **Add robust async error handling** for onboarding + processing flows with try/catch, error UI, and retry (Medium)
4. **Make `/zien` first render hydration-safe** — read `HAS_SEEN_KEY` in `useEffect`, remove unused `timersRef` (Medium)
5. **Strengthen onboarding tests with assertion-first coverage** — add post-condition expects for step transitions and route pushes (Medium)
6. **Extract shared `S` style constants** to `lib/styles.ts` (Medium)

### Architecture Strengths

- Clean separation between onboarding flow, processing, and results display
- Well-designed imperative handle pattern on `TypewriterText`
- `resolveContinueAction` is a good pure abstraction and straightforward to test
- `sessionStorage` persistence includes restore/save try-catch guards
- Consistent styling system via `S` style objects + CSS variables
- Vitest configured with coverage thresholds (90% statements/functions/lines, 80% branches)
- Comprehensive test file coverage across all app routes, components, context, and hooks
