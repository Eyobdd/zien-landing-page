# Zien — Next.js Build Prompt

## Role

Act as a World-Class Senior Creative Technologist and Lead Frontend Engineer. You are building the **complete web experience for Zien** — a cinematic, multi-screen onboarding flow that feels like a private conversation, not a SaaS signup. Every transition should feel intentional, every screen should breathe. The site is a **mission briefing**, not a landing page. Eradicate all generic AI patterns.

---

## What Zien Is

**Zien** (Dutch: "to see") transforms 5-minute daily voice calls into written reflections. Users speak their thoughts; we help them *see* their days — chronicled, clear, and actionable. The tagline is **"Daily clarity, one call away."**

The visual identity is **"Kinfolk meets zine culture"** — premium but not sterile, organic but intentional. Think: a beautifully designed personal journal rendered as a digital product. The stacked-page motif (the logo is two overlapping pages with a forward-looking eye) runs throughout — representing the chronicle building day by day.

The tone is **calm, reflective, warm**. The voice is the institutional "we" throughout — confident but never cold. Like a wise friend, not a corporation.

---

## Tech Stack (STRICT)

| Layer | Tool | Notes |
|---|---|---|
| Framework | **Next.js 15** (App Router) | All routes under `app/`. Use `'use client'` for interactive screens. |
| Styling | **Tailwind CSS v4** | Extend config with Zien design tokens. Use CSS variables for the full token set. |
| Animation | **Framer Motion** | All entrance animations, page transitions, and micro-interactions. Use `AnimatePresence` for screen transitions, `motion.div` for reveals. Use `layout` prop for shared layout animations where appropriate. |
| Fonts | **Google Fonts** | Inter (sans), Playfair Display (serif), JetBrains Mono (mono). Load via `next/font/google`. |
| Icons | **Lucide React** | Minimal icon usage. Only where functionally necessary. |
| State | **React Context + `useState`** | A single `OnboardingContext` to carry user data (name, pronunciation, phone) across screens. |

**Do NOT use:** GSAP, external UI libraries (shadcn, Radix, etc.), any CSS-in-JS library, any database or backend framework. This is a frontend-only build with placeholder hooks for future backend integration.

---

## Design System (EXACT TOKENS — DO NOT DEVIATE)

These tokens are pulled directly from the Zien Design System v3.0. Map them into `tailwind.config.ts` and a `globals.css` `:root` block.

### Colors

```
/* Core Backgrounds */
--color-bg:              #111111
--color-surface:         #1a1a1a
--color-surface-raised:  #222222

/* Brand: Cream (Primary Text & Identity Color) */
--color-cream:           #e8d8d5
--color-cream-dim:       rgba(232, 216, 213, 0.5)
--color-cream-faint:     rgba(232, 216, 213, 0.15)

/* Brand: Dusty Sage (Accent — buttons, links, focus states) */
--color-sage:            #7d9181
--color-sage-dim:        rgba(125, 145, 129, 0.5)
--color-sage-faint:      rgba(125, 145, 129, 0.15)

/* Text Hierarchy */
--color-text-primary:    #e8d8d5
--color-text-secondary:  #8a807d
--color-text-muted:      #5a5654
--color-text-disabled:   #3a3836

/* UI Elements */
--color-border:          #2a2a2a
--color-border-subtle:   #222222
--color-frame-stroke:    #3a3a3a
--color-error:           #a65d5d
```

### Typography

```
/* Font Families */
--font-sans:   'Inter', -apple-system, sans-serif
--font-serif:  'Playfair Display', Georgia, serif
--font-mono:   'JetBrains Mono', 'SF Mono', Consolas, monospace

/* Type Scale */
--text-2xs:  8px     /* Micro labels */
--text-xs:   9px     /* Mono labels, metadata */
--text-sm:   11px    /* Secondary text, hints */
--text-base: 13px    /* Body text */
--text-md:   14px    /* Card titles */
--text-lg:   16px    /* Section headings */
--text-xl:   20px    /* Screen headings */
--text-2xl:  24px    /* Display text */
--text-3xl:  32px    /* Hero text */
--text-4xl:  40px    /* Large display */
--text-5xl:  48px    /* Maximum display */

/* Letter Spacing */
--tracking-tighter: -0.03em
--tracking-tight:   -0.02em
--tracking-wide:     0.05em
--tracking-wider:    0.1em
--tracking-widest:   0.15em

/* Line Heights */
--leading-none:    1
--leading-tight:   1.2
--leading-snug:    1.35
--leading-normal:  1.5
--leading-relaxed: 1.65
```

### Spacing (4px base unit)

```
--space-1:  4px    --space-2:  8px    --space-3:  12px
--space-4:  16px   --space-5:  20px   --space-6:  24px
--space-8:  32px   --space-10: 40px   --space-12: 48px
--space-16: 64px   --space-20: 80px   --space-24: 96px
```

### Borders & Radius

```
--radius-sm:   2px    --radius-md:   3px    --radius-lg:   6px
--radius-xl:   8px    --radius-2xl:  12px   --radius-full: 9999px
--border-thin: 1px    --border-medium: 2px  --border-thick: 3px
```

### Effects

```
--shadow-sm:  0 1px 2px rgba(0,0,0,0.3)
--shadow-md:  0 4px 12px rgba(0,0,0,0.4)
--shadow-lg:  0 8px 24px rgba(0,0,0,0.5)
--shadow-xl:  0 16px 48px rgba(0,0,0,0.6)

--transition-fast:   0.15s ease
--transition-base:   0.2s ease
--transition-slow:   0.3s ease
--transition-slower: 0.5s ease
```

### The Zien Logo (SVG)

The logo is two stacked pages with a forward-looking eye. Use this exact SVG everywhere the logo appears:

```svg
<svg viewBox="0 0 80 80" fill="none">
  <!-- Back page -->
  <rect x="14" y="17" width="42" height="50" rx="2" stroke="currentColor" stroke-width="2" fill="none"/>
  <!-- Front page -->
  <rect x="22" y="12" width="42" height="50" rx="2" stroke="currentColor" stroke-width="2" fill="none"/>
  <!-- Eye circle -->
  <circle cx="43" cy="37" r="8" stroke="currentColor" stroke-width="2" fill="none"/>
  <!-- Pupil (offset right = "looking forward") -->
  <circle cx="46" cy="37" r="2.5" fill="currentColor"/>
</svg>
```

---

## Component Pattern Library (REFERENCE THESE)

Build these as reusable components. Every component must use the design tokens above.

### Buttons

| Variant | Styles |
|---|---|
| **Primary** | `bg-sage`, `text-bg`, `border-sage`. Hover: lighten to `#8da191`. |
| **Secondary** | `bg-transparent`, `text-cream`, `border-cream`. Hover: `bg-cream`, `text-bg` (invert). |
| **Ghost** | `bg-transparent`, `text-secondary`, `border-border`. Hover: `border-cream`, `text-cream`. |
| **Text** | No border/bg. `text-sage`. Hover: `bg-sage-faint`. |

All buttons: `font-sans`, `font-medium`, `radius-md`, `border-2`, `transition-base`. Padding: `12px 20px` default, `8px 12px` small, `16px 24px` large.

### Inputs

| Variant | Styles |
|---|---|
| **Minimal (underline)** | No border except `border-bottom: 2px solid cream-dim`. Focus: `border-bottom-color: sage`. Background: `surface`. |
| **Standard (boxed)** | `border: 1px solid border`, `radius-md`, `bg-surface`. Focus: `border-color: sage`. |
| **Phone** | Country code selector (mono, bordered) + number input (wide tracking). |
| **PIN / Verification** | 6 individual `48×56px` digit boxes, `mono font`, `xl text`, `radius-lg`. Focus: `sage border` + `surface-raised bg`. Auto-advance on input. |

### Cards (Zine Style)

Zien's signature: stacked-page cards with a **frame layer** behind and a **body layer** on top, offset by `28px` diagonally. Body uses a rating-based background color. Border: `2px solid cream`. The frame: `2px solid frame-stroke`, no fill.

### Checkboxes (Notes-App Style)

Circular checkboxes (`24px`, `radius-full`). Unchecked: `border-border`. Checked: `bg-sage`, `border-sage`, with a check SVG that scales in. Checked text gets `text-muted` + `line-through`.

---

## Application Architecture

### Route Structure

```
app/
├── layout.tsx              # Root layout — fonts, metadata, OnboardingProvider
├── globals.css             # Tailwind directives + CSS custom properties
├── page.tsx                # Redirect to /onboarding
├── onboarding/
│   ├── layout.tsx          # Onboarding shell — centered, max-width, AnimatePresence wrapper
│   └── page.tsx            # The onboarding flow (Screens 1–11), client component
├── processing/
│   └── page.tsx            # Screen 12 — processing animation
├── zien/
│   ├── page.tsx            # Screen 13 — the interactive hub ("Your Zien")
│   └── transcript/
│       └── page.tsx        # Screen 14 — full transcript view
```

### State Management

Create an `OnboardingContext` with the following shape:

```typescript
interface OnboardingState {
  name: string;
  pronunciation: string;
  phoneNumber: string;
  phoneVerified: boolean;
  callCompleted: boolean;
  // Post-call data (populated after call)
  transcript: TranscriptEntry[] | null;
  todoItems: TodoItem[] | null;
}

interface TranscriptEntry {
  question: string;
  answer: string;
}

interface TodoItem {
  id: string;
  text: string;
  completed: boolean;
}
```

Persist state to `sessionStorage` so it survives page refreshes during onboarding.

---

## Screen-by-Screen Specification

The onboarding is a **single-page flow** within `/onboarding` — a client component that tracks a `step` (1–11) and animates between screens. Do NOT use separate routes for each step. Use Framer Motion `AnimatePresence` with `mode="wait"` for transitions.

### Global Screen Rules

- **Layout:** All screens are vertically centered in the viewport, max-width `480px`, horizontal padding `24px`.
- **Typography:** All narrative text uses `font-serif` (Playfair Display) at `text-xl` to `text-2xl` with `leading-relaxed`. Labels and hints use `font-mono` at `text-xs` with `tracking-wide`.
- **Transitions:** Each screen fades in from below (`y: 20, opacity: 0` → `y: 0, opacity: 1`) over `0.5s` with `ease-out`. Exit: fade up (`y: -10, opacity: 0`) over `0.3s`.
- **Continue buttons:** `btn-primary` style. Full width on mobile. Text varies per screen.
- **Progress:** No visible progress bar. The pacing *is* the progress. (Optional: a subtle `1/11` monospace counter in `text-muted` at the top.)

---

### Screen 1 — "The Hook"

```
Most people lose sight of the life they want,
because the day's details take over.

[Continue]
```

**Implementation:**
- Two lines of serif text. First line in `text-cream`. Second line slightly dimmer (`text-secondary`).
- Text should animate in word-by-word or line-by-line with staggered delays (`0.08s` per word or `0.3s` per line).
- Single `[Continue]` button, primary style.

---

### Screen 2 — "The Empathy"

```
You already know what to do.
The hard part is keeping it in sight.

[Continue]
```

**Implementation:**
- Same serif typography.
- First line bold/full cream. Second line secondary.
- Fade-in entrance.

---

### Screen 3 — "The Escalation"

```
But what if you could keep it in sight?

What if it only took five minutes?

What if it started today?

[Continue]
```

**Implementation:**
- Three questions, each on its own line with generous vertical spacing (`space-8` between lines).
- **Stagger the reveals:** Each question fades in one at a time with `0.8s` delays between them. The `[Continue]` button only appears after all three have revealed.
- The word **"five minutes"** and **"today"** can be subtly highlighted in `text-cream` (if the surrounding text is secondary) or in `text-sage`.

---

### Screen 4 — "The Identity"

```
We are Zien.

In Dutch, zien is the verb "to see."

We help you zien your days, making them
chronicled, clear, and actionable.

We call. You speak. We listen.
Then we turn your words into tomorrow's plan.

[Continue]
```

**Implementation:**
- **"We are Zien."** — large, `text-3xl`, `font-sans`, `font-semibold`, with the Zien logo animating in above it (subtle scale-up from `0.9` to `1` with fade).
- **"In Dutch, zien is the verb 'to see.'"** — `font-serif`, `font-italic`, `text-secondary`.
- **"We help you zien your days..."** — Use lowercase italic for "zien" as a verb (styled subtly, perhaps italic serif), uppercase "Zien" for the brand.
- **"chronicled, clear, and actionable"** — consider a slight emphasis (sage color or semibold).
- **"We call. You speak. We listen."** — `font-mono`, `text-sm`, `tracking-wide`. Feels like a protocol statement.
- **"Then we turn your words into tomorrow's plan."** — `font-serif`, full cream.
- **Pacing:** Animate these blocks in with generous pauses. Each beat should land before the next appears. Use staggered `motion.div` blocks with `0.6s` to `1s` delays.

---

### Screen 5 — "The Name"

```
What's your name?

Name [____]

[Next]
```

**Implementation:**
- Question in serif, `text-2xl`.
- Single text input, `input-minimal` (underline) style. Label "Name" in mono/xs above.
- `[Next]` button only enables when input is non-empty.
- On submit: save `name` to OnboardingContext, advance.

---

### Screen 6 — "The Pronunciation"

```
We pronounce Zien like "Zeen."
(Rhymes with "seen.")

How do you pronounce your name?

Pronunciation (phonetic) [____]
(Example: "SAIR-uh", "Yobe")

[Next]
```

**Implementation:**
- **"Zeen"** in serif italic, slightly larger. The parenthetical in mono, muted.
- Input with `input-minimal` style. Hint text below in `text-muted` mono.
- This screen establishes reciprocity — Zien tells you how to say its name, then asks yours.

---

### Screen 7 — "The Briefing"

```
Alright, {Name}.

Five questions. One at a time.
You answer fully. We wait.
Then we ask the next question.

[Continue]
```

**Implementation:**
- **"Alright, {Name}."** — Insert the user's name from context. `text-2xl`, serif, cream. This is the first personalized moment — make it feel warm.
- The protocol description uses mono font, muted, small. Like reading mission parameters.
- Consider a slight animation where the "Alright, {Name}." line appears first, pauses, then the rest fades in.

---

### Screen 8 — "The Promise"

```
When the call ends:

You get a plan for tomorrow—pulled from your own words.
And over time, you start seeing the patterns in how you live.

[Continue]
```

**Implementation:**
- **"When the call ends:"** — mono, muted, uppercase, `tracking-widest`. Like a section label.
- The two outcomes in serif, `text-xl`, cream.
- **"seeing"** echoes the "zien" thread — don't highlight it, let it land naturally.

---

### Screen 9 — "The Phone Number"

```
Where should we call you for your first check-in?

We'll only call when you're ready.

Phone number [____]

[Send code]
```

**Implementation:**
- Question in serif, `text-2xl`.
- Reassurance line ("We'll only call when you're ready.") in `text-secondary`, smaller.
- Phone input using the **phone input component**: country code selector (default `+1 🇺🇸`) + number field with `tracking-wide`.
- `[Send code]` button, primary style. Triggers the SMS verification flow.

**Backend hook (PLACEHOLDER):**
```typescript
// hooks/usePhoneVerification.ts
export function usePhoneVerification() {
  const sendCode = async (phoneNumber: string): Promise<{ success: boolean }> => {
    // TODO: Wire to Twilio / your SMS provider
    console.log('[PLACEHOLDER] Sending verification code to:', phoneNumber);
    // Simulate success after 1.5s
    await new Promise(resolve => setTimeout(resolve, 1500));
    return { success: true };
  };

  const verifyCode = async (code: string): Promise<{ success: boolean }> => {
    // TODO: Wire to verification endpoint
    console.log('[PLACEHOLDER] Verifying code:', code);
    await new Promise(resolve => setTimeout(resolve, 1000));
    return { success: true };
  };

  return { sendCode, verifyCode };
}
```

---

### Screen 10 — "The Verification"

```
Enter the code we texted you.

Code [____]

[Verify]
```

**Implementation:**
- Use the **PIN input** component: 6 individual digit boxes.
- Auto-advance cursor to next box on input. Auto-submit when all 6 are filled.
- On verification: set `phoneVerified: true` in context, advance.
- Show error state (red border, shake animation) if code is wrong.

---

### Screen 11 — "The Launch"

```
You're set. Ready?

[Start my call]  [Schedule instead]
```

**Implementation:**
- **"You're set."** — large serif, cream. **"Ready?"** — same line or next line, slightly playful.
- Two buttons side-by-side:
  - `[Start my call]` — primary (`btn-primary`), prominent.
  - `[Schedule instead]` — ghost (`btn-ghost`), secondary.
- `[Start my call]` navigates to `/processing`.
- `[Schedule instead]` — for now, opens a placeholder modal or navigates to a scheduling placeholder.

**Call hook (PLACEHOLDER):**
```typescript
// hooks/useCall.ts
export function useCall() {
  const initiateCall = async (phoneNumber: string): Promise<void> => {
    // TODO: Wire to Vapi / Bland / your voice AI provider
    console.log('[PLACEHOLDER] Initiating call to:', phoneNumber);
  };

  return { initiateCall };
}
```

---

### Screen 12 — "Processing" (`/processing`)

```
[Animated Zien logo — wobbling, eye blinking, pages pulsing]

Processing your reflection

Transcribing audio...

[Progress bar: 0% → 100%]
```

**Implementation:**
- Full-screen, centered.
- **Animated logo:** The Zien SVG logo with these CSS animations:
  - `logo-wobble`: Subtle ±2° rotation, `2s` ease-in-out infinite.
  - `page-pulse-front`: Sage fill fades in/out with slight scale, `2.5s` infinite.
  - `page-pulse-back`: Same but dimmer and slightly delayed.
  - `eye-blink`: `scaleY(0.1)` blink every `3s`, delayed `1s`.
- **Status text:** "Processing your reflection" in serif, `text-lg`, cream. Below: "Transcribing audio..." in mono, `text-xs`, muted. This status text should cycle through stages: "Transcribing audio..." → "Extracting insights..." → "Building your plan..." with fade transitions.
- **Progress bar:** `4px` height, sage fill, `radius-full`. Animate from `0%` to `100%` over `8–10 seconds`.
- After completion: auto-navigate to `/zien` with a smooth transition.

**Post-call data hook (PLACEHOLDER):**
```typescript
// hooks/useProcessing.ts
export function useProcessing() {
  const fetchResults = async (): Promise<{
    transcript: TranscriptEntry[];
    todoItems: TodoItem[];
  }> => {
    // TODO: Wire to your processing API
    console.log('[PLACEHOLDER] Fetching call results...');
    await new Promise(resolve => setTimeout(resolve, 8000));

    // Return mock data for now
    return {
      transcript: [
        { question: "What are you grateful for today?", answer: "I'm grateful for the quiet morning I had before anyone else woke up. Just me and my coffee. It's rare and I notice I'm calmer the rest of the day when I get that." },
        { question: "What did you do today?", answer: "Worked on the pitch deck most of the morning. Had a really good call with a potential partner. Took a walk around 3pm when I felt my energy dipping — that helped." },
        { question: "What are you proud of today?", answer: "I said no to a meeting that didn't need me. Small thing but I've been working on protecting my time." },
        { question: "What do you want to do tomorrow?", answer: "Finish the financial model, send it to James. Go for a run before 8am. Call mom — I keep pushing it and I shouldn't." },
        { question: "How would you rate your day? (-2 to +2)", answer: "+1 — Good day. Not perfect, but I moved things forward and stayed present." }
      ],
      todoItems: [
        { id: '1', text: 'Finish the financial model', completed: false },
        { id: '2', text: 'Send model to James', completed: false },
        { id: '3', text: 'Run before 8am', completed: false },
        { id: '4', text: 'Call mom', completed: false }
      ]
    };
  };

  return { fetchResults };
}
```

---

### Screen 13 — "Your Zien" (`/zien`)

This is the **post-call interactive hub** — the emotional payoff. It reveals the concept of the "zine."

```
Your check-ins are saved.
Over time, they become a record—

your own publication of what you actually lived.

A zine.

Your Zien.

[Card 1: Transcript Preview]
[Card 2: Interactive To-Do List]

[I want to be part of the 10 person pilot]
[Share this experience]
```

**Implementation:**

**Narrative Reveal (top section):**
- Text animates in sequentially with generous delays.
- "Your check-ins are saved." — serif, `text-xl`, cream.
- "Over time, they become a record—" — serif, secondary.
- "your own publication of what you actually lived." — serif, cream. Slight pause here.
- "A zine." — large, `text-3xl`, serif italic, cream. This is the reveal moment — give it dramatic weight. Consider a subtle scale-up.
- "Your Zien." — `text-4xl`, `font-sans`, `font-semibold`, sage color. The brand payoff. Pause, then the logo fades in subtly beside or above it.

**Card 1 — Transcript Preview:**
- Zine-styled card (use the stacked-page card pattern — frame behind, body on top).
- Header: `📄 Your Transcript` (or use a Lucide `FileText` icon) in mono, small.
- Shows the first question and first 2–3 lines of the answer as a preview.
- Bottom: "Tap to read full transcript ↓" in sage, mono, small.
- **Entire card is tappable** → navigates to `/zien/transcript`.
- Hover/tap state: subtle `translateY(-2px)` lift + `shadow-md`.

**Card 2 — Interactive To-Do List:**
- Same card style.
- Header: `✓ Your To-Do List` (or Lucide `CheckCircle`).
- Shows the todo items with **circular checkboxes** (notes-app style from the design system). Tapping toggles `completed` state immediately (local state, no API call needed).
- Completed items get `text-muted` + `line-through`.
- Two action buttons at bottom of card:
  - `[Text this to me]` — mono, small, ghost style. Placeholder action: `console.log('[PLACEHOLDER] Sending todos via SMS')`.
  - `[Share]` — mono, small, ghost style. Placeholder: `navigator.share()` or clipboard copy.

**Cards animate in:** Stagger with `0.15s` delay between them. Slide up from `y: 30` with fade.

**Primary CTA:**
- `[I want to be part of the 10 person pilot]`
- `btn-primary`, large, full-width. **Visually dominant** — sage background, large padding.
- Links to external Google Form: open in new tab.
- URL placeholder: `https://forms.google.com/PLACEHOLDER_PILOT_FORM`

**Secondary CTA:**
- `[Share this experience]`
- `btn-ghost`, below the primary.
- Triggers `navigator.share()` with:
  ```
  title: "Zien"
  text: "I just tried Zien — a 5-minute call that turns your thoughts into tomorrow's plan."
  url: "https://zien.app"
  ```
- Fallback: copy to clipboard with a toast notification ("Link copied").

---

### Screen 14 — Full Transcript (`/zien/transcript`)

```
[← Back]

Your Transcript

What are you grateful for today?
→ [Full answer]

What did you do today?
→ [Full answer]

...

[← Back to your Zien]
```

**Implementation:**
- **Header:** Back button (Lucide `ArrowLeft` + "Back") linking to `/zien`. Fixed or sticky at top.
- **Title:** "Your Transcript" in sans, `text-xl`, semibold.
- **Content:** Scrollable list of Q&A pairs:
  - Question: serif, `text-md`, `text-secondary`, italic.
  - Arrow indicator: `→` in sage.
  - Answer: sans, `text-base`, cream, `leading-relaxed`.
  - Divider between each pair (`1px solid border`).
- **Bottom button:** `[← Back to your Zien]` — `btn-text` style, sage, full width.
- **Transition:** Slide in from right (screen 13 → 14), slide back left on return.

---

## Animation Guidelines (Framer Motion)

### Page Transitions

```typescript
// Use these as motion variants throughout

const fadeSlideUp = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -10 },
  transition: { duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] }
};

const staggerChildren = {
  animate: {
    transition: { staggerChildren: 0.08 } // 0.08 for text, 0.15 for cards
  }
};
```

### Micro-Interactions

- **Buttons:** `whileHover={{ scale: 1.03 }}` with `transition: { type: "spring", stiffness: 400 }`.
- **Cards:** `whileHover={{ y: -2 }}` with `transition: { duration: 0.2 }`.
- **Inputs on focus:** Animate border color change (use Framer Motion or CSS transition).
- **Checkboxes:** Check icon scales from `0.5` to `1` with spring on toggle.

### Loading/Processing Animations

Use CSS `@keyframes` for the logo animations on the processing screen (they run continuously and don't need Framer Motion orchestration):

```css
@keyframes logo-wobble {
  0%, 100% { transform: rotate(-2deg); }
  50% { transform: rotate(2deg); }
}

@keyframes page-pulse {
  0%, 100% { opacity: 0; transform: scale(0.95); }
  30%, 70% { opacity: 1; transform: scale(1); }
}

@keyframes eye-blink {
  0%, 45%, 55%, 100% { transform: scaleY(1); }
  50% { transform: scaleY(0.1); }
}
```

---

## Typography Rules (ENFORCED)

| Context | Font | Weight | Size | Tracking | Color |
|---|---|---|---|---|---|
| Screen narrative / questions | Serif (Playfair) | 400–500 | `text-xl` to `text-2xl` | Normal | Cream |
| Brand name "Zien" | Sans (Inter) | 600 | Context-dependent | Tight | Cream or Sage |
| Verb "zien" (lowercase) | Serif italic | 400i | Matches surrounding text | Normal | Cream |
| Protocol/system text | Mono (JetBrains) | 400 | `text-xs` to `text-sm` | Wide to Wider | Muted |
| Form labels | Mono | 500 | `text-xs` | Wide | Secondary |
| Form hints | Mono | 400 | `text-xs` | Normal | Muted |
| Button text | Sans | 500 | `text-base` | Normal | Varies |
| Card metadata | Mono | 400 | `text-xs` to `text-2xs` | Wide | Muted |

---

## Responsive Behavior

- **Mobile-first.** The onboarding flow is designed primarily for mobile viewports (`375px`–`430px`).
- All screens: centered, max-width `480px`, padding `24px`.
- Buttons: full-width on mobile (`< 640px`), auto-width on larger screens.
- Cards on Screen 13: stack vertically. Full width minus padding.
- Font sizes: use `clamp()` for display text. E.g., `clamp(24px, 5vw, 40px)` for large headings.
- The processing screen logo: `96px` on mobile, up to `128px` on desktop.

---

## File Structure (EXPECTED OUTPUT)

```
zien/
├── app/
│   ├── layout.tsx
│   ├── globals.css
│   ├── page.tsx
│   ├── onboarding/
│   │   ├── layout.tsx
│   │   └── page.tsx
│   ├── processing/
│   │   └── page.tsx
│   └── zien/
│       ├── page.tsx
│       └── transcript/
│           └── page.tsx
├── components/
│   ├── ui/
│   │   ├── Button.tsx
│   │   ├── Input.tsx
│   │   ├── PhoneInput.tsx
│   │   ├── PinInput.tsx
│   │   ├── Checkbox.tsx
│   │   ├── Card.tsx
│   │   └── Toast.tsx
│   ├── ZienLogo.tsx
│   ├── AnimatedLogo.tsx       # Processing screen animated version
│   ├── TranscriptCard.tsx
│   └── TodoCard.tsx
├── context/
│   └── OnboardingContext.tsx
├── hooks/
│   ├── usePhoneVerification.ts
│   ├── useCall.ts
│   └── useProcessing.ts
├── lib/
│   └── constants.ts           # Mock data, form URLs, brand copy
├── tailwind.config.ts
├── next.config.ts
├── package.json
└── tsconfig.json
```

---

## Critical Quality Gates

Before considering the build complete, verify:

- [ ] **No sharp corners** on any interactive element. Everything uses the radius system.
- [ ] **No pure white (#fff) or pure black (#000)** anywhere. Only the design token palette.
- [ ] **Serif for narrative, sans for UI, mono for system/data.** No exceptions.
- [ ] **Every screen transition** uses Framer Motion AnimatePresence with fade-slide.
- [ ] **Every button** has a hover state with the magnetic `scale(1.03)` spring.
- [ ] **Screen 4** feels like a brand reveal — pacing, logo, each beat landing with a pause.
- [ ] **Screen 13** feels like an earned moment — the "zine" reveal has dramatic weight.
- [ ] **The processing screen** logo wobbles, blinks, and pulses exactly as specified.
- [ ] **PIN input** auto-advances and auto-submits.
- [ ] **Todo checkboxes** toggle immediately with the notes-app circle pattern.
- [ ] **All placeholder hooks** are clearly marked with `[PLACEHOLDER]` console logs.
- [ ] **Mobile-first** — looks perfect on a 390px viewport. Gracefully expands on desktop.
- [ ] **No generic AI patterns** — no gradient meshes, no glassmorphism, no excessive shadows, no rounded-[2rem] containers. This is editorial, warm, and deliberate.

---

## Execution Directive

Do not build a website. Build a **private conversation** that happens to live in a browser. Every screen is a beat in a narrative arc. The user should feel *listened to* before they've said a word. The pacing is everything — too fast and it's pushy, too slow and it's pretentious. Find the breath between screens.

Build the entire application. Every file, every component, every animation. No placeholders except the three explicit backend hooks. Ship it complete.
