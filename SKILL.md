---
name: brekup-web-guide
description: Complete architecture, design system, screen flow, and developer runbook for Brekup — the invite-only, 3-minute platonic audio-video diner web application. Use when editing, testing, refactoring, or extending the Brekup codebase.
---

# Brekup Web Application Guide & Developer Skill

This skill documents the full architecture, design system, screen lifecycle, UI invariants, and development workflows for **Brekup** (`brekup-web`). Any AI agent or developer working on this repository should follow the specifications and constraints below.

---

## 1. Project Overview & Product Philosophy

- **Tagline**: *"Strangers. Not for long. The internet's late-night diner."*
- **Core Concept**: An invite-only, high-trust social discovery platform connecting two real people for **3-minute (180s)** platonic, high-fidelity audio/video conversations.
- **Key Tenets**:
  - **180s Strict Timer**: Calls have a fixed countdown to keep interactions spontaneous, low-pressure, and punchy.
  - **100% Platonic**: Designed for genuine human connection, shared laughs, and casual banter, rather than dating or superficial swiping.
  - **Zero Pressure & Mutual Spark**: When time expires, users have 5 seconds to mutually opt-in to keep in touch. If either party passes, a humorous diner receipt ("Breakup Certificate") is issued and neither party's contact info is shared.
  - **Smooth "Next Stranger" Flow**: Inside active calls, clicking "Next Stranger" immediately switches to another available table/stranger rather than booting the user back to the lounge.

---

## 2. Design System & Aesthetic Invariants

> [!IMPORTANT]
> **Strict Theme Rule — Warm Cream / Latte Diner Aesthetic**:
> The UI must **never** revert to a dark/night mode (e.g. `#080B12`, `#0A0C14`). The entire visual language is anchored in warm cream, latte, paper textures, and tactile physical diner motifs.

### 2.1 Color Palette
- **Background Base**: `#FAF8F5` (Warm Cream / Milk Paper)
- **Cards & Surfaces**: `#FFFFFF` (Clean porcelain white) with subtle shadows (`shadow-sm` or `shadow-md`)
- **Borders & Dividers**: `#E5E0D5` (Soft warm stone border)
- **Primary Text & Headings**: `#141413` (Deep graphite / near-black)
- **Secondary / Muted Text**: `#71716A` (Warm mid-gray)
- **Soft Accent Fills**: `#F3EFE6`, `#EFE9DD`, `#F8F6F0`
- **Status / Accent Colors**:
  - Success / Validated: Emerald (`#10B981` / `#059669`)
  - Accent / Spark: Amber / Coral (`#F59E0B`, `#EA580C`)
  - Danger / End Call: Red (`#EF4444`, `#DC2626`)

### 2.2 Typography & Elements
- **Font**: Clean modern sans-serif (`font-sans`, Inter / system UI stack) with tabular numeric displays (`tabular-nums`) for timers and codes.
- **Buttons**:
  - `diner-btn-primary`: Solid black (`#141413`) pill or rounded-xl, crisp white text, active press feedback (`active:scale-[0.98]`).
  - `diner-btn-secondary`: Crisp white background, `#E5E0D5` border, `#141413` text, subtle hover shade (`#F5F2EB`).
- **Physical Ticket & Diner Motifs**:
  - VIP Pass ticket (`ScreenInvite.tsx`) with perforated edge notches (`diner-ticket-notches`), live status pill (`128 AT TABLES`), sound visualizer bars, and bottom barcode stub.
  - Diner receipt styling (`ScreenBreakupCertificate.tsx`) with jagged paper tears, monospace breakdown, and diner stamp.
- **Onboarding Stepper**:
  - 4 connected squircle badges: `01 Invite`, `02 Phone`, `03 Safety`, `04 Vibe`.
  - Hidden on mobile viewports (`hidden md:flex`) to preserve screen real estate.

---

## 3. Technology Stack & Key Libraries

- **Framework**: [React 18](file:///Users/vishal/Desktop/Brekup/package.json) (`react`, `react-dom`)
- **Build Tool**: [Vite 5](file:///Users/vishal/Desktop/Brekup/vite.config.ts) with `@vitejs/plugin-react`
- **Language**: [TypeScript](file:///Users/vishal/Desktop/Brekup/tsconfig.json) (strict mode)
- **Styling**: [Tailwind CSS 3](file:///Users/vishal/Desktop/Brekup/tailwind.config.js) + [PostCSS](file:///Users/vishal/Desktop/Brekup/postcss.config.js)
- **Icons**: [Lucide React](file:///Users/vishal/Desktop/Brekup/package.json) (`lucide-react`)
- **FX**: `canvas-confetti` (for mutual spark celebrations)
- **Audio Synthesizer**: Pure Web Audio API in [`src/utils/audio.ts`](file:///Users/vishal/Desktop/Brekup/src/utils/audio.ts) (no external MP3 dependencies).

---

## 4. Screen Architecture & State Navigation

Navigation is centrally managed in [`src/App.tsx`](file:///Users/vishal/Desktop/Brekup/src/App.tsx) via the `screen: AppScreen` state:

```
invite (01)
  │
  ▼
verify-phone (02)
  │
  ▼
safety-check (03)
  │
  ▼
lounge (04) ◄────────────────────────────────────────┐
  │                                                   │
  ▼                                                   │
matching (Finding Table)                              │
  │                                                   │
  ▼                                                   │
call (180s live session)                              │
  ├── [Next Stranger] ──► (swaps partner in-place)    │
  ├── [End / Skip] ───────────────────────────────────┤
  ▼ (Timer hits 0)                                    │
keep-in-touch (5s mutual spark)                       │
  ├── [Mutual Spark] ──► rolodex-vault ───────────────┤
  └── [Pass / Breakup] ──► breakup-certificate ───────┘
```

### Component Map (`src/components/`):
1. **[`DinerHeader.tsx`](file:///Users/vishal/Desktop/Brekup/src/components/DinerHeader.tsx)**: Global persistent header with Brekup diner logo, screen breadcrumb, trust score badge (`240`), and sound toggle.
2. **[`DinerFooter.tsx`](file:///Users/vishal/Desktop/Brekup/src/components/DinerFooter.tsx)**: Minimal warm footer with live diner operational status and copyright.
3. **[`OnboardingStepper.tsx`](file:///Users/vishal/Desktop/Brekup/src/components/OnboardingStepper.tsx)**: Linked squircle step indicators for screens 1 through 4.
4. **[`ScreenInvite.tsx`](file:///Users/vishal/Desktop/Brekup/src/components/ScreenInvite.tsx)**: VIP admission pass ticket with live occupancy, barcode stub, invite code validation (`LATE-NIGHT-8`), phone input, and Google Auth option.
5. **[`ScreenVerifyPhone.tsx`](file:///Users/vishal/Desktop/Brekup/src/components/ScreenVerifyPhone.tsx)**: 6-digit OTP verification card with auto-focus and resend countdown.
6. **[`ScreenSafetyCheck.tsx`](file:///Users/vishal/Desktop/Brekup/src/components/ScreenSafetyCheck.tsx)**: Camera liveness check, oval head-alignment guide, and safety commitments.
7. **[`ScreenLounge.tsx`](file:///Users/vishal/Desktop/Brekup/src/components/ScreenLounge.tsx)**: 3 vibe selection cards (`Low Battery`, `Casual Chill`, `Chaotic Energy`), auto-blur toggle, and table matching trigger.
8. **[`ScreenMatching.tsx`](file:///Users/vishal/Desktop/Brekup/src/components/ScreenMatching.tsx)**: Radar scanning screen searching for an open table.
9. **[`ScreenCall.tsx`](file:///Users/vishal/Desktop/Brekup/src/components/ScreenCall.tsx)**: Active 180s video call UI featuring:
   - Synchronized 180s countdown timer with audio warning beeps.
   - Dual-feed video view (remote stranger hero view + draggable/clickable PiP local feed).
   - Minimal 1-line conversation topic prompt.
   - Floating frosted dock with Mute, Video Toggle, Face Filter, Report, and **Next Stranger** action.
   - Multi-stranger rotation state (swapping through 5 simulated profiles seamlessly without dropping call context).
10. **[`ScreenKeepInTouch.tsx`](file:///Users/vishal/Desktop/Brekup/src/components/ScreenKeepInTouch.tsx)**: 5-second countdown mutual spark choice (`Keep in Touch` vs `Polite Breakup`).
11. **[`ScreenRolodexVault.tsx`](file:///Users/vishal/Desktop/Brekup/src/components/ScreenRolodexVault.tsx)**: Rolodex directory of matched contacts, meme vault, and export options.
12. **[`ScreenBreakupCertificate.tsx`](file:///Users/vishal/Desktop/Brekup/src/components/ScreenBreakupCertificate.tsx)**: Retro physical receipt summarizing the 3-minute encounter with stamp of discharge.

---

## 5. Web Audio Synthesis Guide

All application sound effects are synthesized client-side in [`src/utils/audio.ts`](file:///Users/vishal/Desktop/Brekup/src/utils/audio.ts) using the Web Audio API:
- `soundFX.click()`: Subtle 800Hz tactile tap.
- `soundFX.dialTick()`: Short wooden pitch tick for sliders/dials.
- `soundFX.bellDing()`: 1046Hz high-Q diner service bell for successful actions and approvals.
- `soundFX.matchFound()`: Upbeat harmonic chime for table matching.
- `soundFX.timerBeep()`: Warning beeps for call expiration.
- `soundFX.sparkSuccess()`: Major arpeggio celebration sound for mutual sparks.

Sound is enabled by default and can be muted via `soundFX.toggleMute()`.

---

## 6. Developer Workflows & Commands

Run all commands from the repository root `/Users/vishal/Desktop/Brekup`:

### 6.1 Install Dependencies
```bash
npm install
```

### 6.2 Start Local Development Server
```bash
npm run dev -- --host 127.0.0.1 --port 3000
```
Open `http://127.0.0.1:3000` in the browser.

### 6.3 Type-Check & Build Production Bundle
```bash
npm run build
```
This runs `tsc && vite build`. Ensure that 0 TypeScript errors are emitted.

### 6.4 Preview Production Build
```bash
npm run preview -- --host 127.0.0.1 --port 4173
```

---

## 7. Guidelines for Agents & Contributors

1. **Preserve the Warm Cream Palette**:
   - Always test styling changes against the latte/cream palette (`#FAF8F5`, `#141413`, `#E5E0D5`).
   - Do not reintroduce slate/zinc dark backgrounds.
2. **Smooth Stranger Navigation**:
   - In `ScreenCall.tsx`, clicking `Next Stranger` must advance `currentStrangerIndex = (prev + 1) % strangers.length` and reset the timer or prompt without dismounting the screen or throwing the user out to the lounge.
3. **Responsive Mobile First**:
   - Keep forms, video feeds, and cards responsive.
   - Stepper is hidden on mobile (`hidden md:flex`) to avoid breaking vertical viewport layouts.
4. **Always Verify Compilation**:
   - Run `npm run build` after editing components or types to guarantee zero TypeScript or bundler errors.

