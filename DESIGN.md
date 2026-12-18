---
name: UTSAVLY
description: Editorial luxury celebration marketplace in Burgundy, Blush Pink, and Ivory.
colors:
  burgundy: "#762C40"
  burgundy-deep: "#5A1E2F"
  burgundy-hover: "#5F2132"
  burgundy-bright: "#923B53"
  blush: "#E8B7B7"
  offwhite: "#FFF7F5"
  surface-white: "#FFFFFF"
  muted-gold: "#D5AA70"
  espresso: "#2C161D"
  espresso-soft: "#5C3B44"
  rose-muted: "#8A6872"
  rose-text: "#6E5058"
typography:
  display:
    fontFamily: "\"Playfair Display\", Georgia, serif"
    fontSize: "clamp(2rem, 4vw, 3.5rem)"
    fontWeight: 600
    lineHeight: 1.15
  title:
    fontFamily: "\"Playfair Display\", Georgia, serif"
    fontSize: "1.25rem"
    fontWeight: 600
    lineHeight: 1.3
  body:
    fontFamily: "\"DM Sans\", -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: "\"DM Sans\", -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 500
    lineHeight: 1.4
rounded:
  sm: "0.5rem"
  md: "0.75rem"
  lg: "1rem"
  xl: "1.5rem"
  full: "9999px"
spacing:
  xs: "0.25rem"
  sm: "0.5rem"
  md: "1rem"
  lg: "1.5rem"
  xl: "2rem"
components:
  button-primary:
    backgroundColor: "{colors.burgundy}"
    textColor: "{colors.offwhite}"
    rounded: "{rounded.full}"
    padding: "0.625rem 1.25rem"
  button-primary-hover:
    backgroundColor: "{colors.burgundy-hover}"
  card-glass:
    backgroundColor: "{colors.surface-white}"
    textColor: "{colors.espresso}"
    rounded: "{rounded.lg}"
    padding: "1rem"
---

# Design System: UTSAVLY

## Overview

**Creative North Star: "The Editorial Celebration Atelier"**

UTSAVLY pairs warm, celebratory editorial typography with a restrained light-mode palette of **Burgundy (`#762C40`)**, **Blush Pink (`#E8B7B7`)**, and **Ivory Off-White (`#FFF7F5`)**. Surfaces rely on translucent glassmorphic layering, soft burgundy-tinted ambient shadows, and crisp rose-tinted hairlines rather than heavy dark borders or neon accents.

**Key Characteristics:**
- Warm light-mode-first canvas (`#FFF7F5`) with high-contrast espresso ink (`#2C161D`).
- Editorial serif headings (`Playfair Display`) paired with clean geometric sans-serif UI copy (`DM Sans`).
- Translucent `.glass-panel` and `.glass-card` surfaces with `1px` blush borders (`rgba(232, 183, 183, 0.6–0.65)`).
- Ambient, reduced-motion-aware atmospheric motion (`MotionConfig reducedMotion="user"`).

## Colors

A warm, celebratory palette anchored by deep burgundy, soft blush pink, muted gold accents, and ivory off-white.

### Primary
- **Burgundy (`#762C40` / `--color-burgundy`):** Primary brand color, active states, key icons, text selection highlight, and primary CTA gradient start.
- **Burgundy Deep (`#5A1E2F` / `--color-burgundy-deep`):** Deep contrast accent and dark hover states.
- **Luxury Gradient (`#762C40` → `#923B53`, hover `#5F2132` → `#762C40`):** Used on `.luxury-gradient-btn` primary action buttons.

### Secondary & Accent
- **Blush (`#E8B7B7` / `--color-blush`):** Hairline borders (`rgba(232, 183, 183, 0.6)`), pill outlines, scrollbar thumb, and soft surface tints.
- **Muted Gold (`#D5AA70` / `--color-muted-gold`):** Secondary celebratory accent used in taxonomy highlights and luxury badges.

### Neutral
- **Off-White Ivory (`#FFF7F5` / `--color-offwhite`):** Global page background (`html`, `body`), modal surface, and light text on burgundy.
- **Pure White (`#FFFFFF`):** Elevated card surfaces (`.glass-card` at `rgba(255, 255, 255, 0.94)`), modal headers, and secondary pill backgrounds.
- **Espresso (`#2C161D` / `--color-espresso`):** Primary body copy and high-contrast headings.
- **Rose Muted (`#8A6872` / `--color-rose-muted`) & Rose Text (`#6E5058` / `#5C3B44`):** Secondary labels, metadata, and subtitles.

## Typography

- **Display & Editorial (`--font-display`):** `"Playfair Display", Georgia, serif` — applied automatically to `h1`, `h2`, `h3`, and `.font-serif-editorial` (e.g., modal titles `text-xl font-semibold text-[#762C40]`).
- **UI & Body (`--font-sans`):** `"DM Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif` — applied globally to `html` with `antialiased` rendering.
- **Hierarchy:** Editorial serif for emotional/section headings; `DM Sans` (`text-xs` to `text-base`) for dense marketplace metadata, pricing (`₹`), capacity pills, and dashboard tables.

## Layout

- **Page Shell (`src/App.tsx`):** `min-h-screen flex flex-col bg-[#FFF7F5] text-[#2C161D]` with sticky `Navbar`, `flex-1` `<main>`, and `Footer`.
- **Responsive Breakpoints:** Standard Tailwind v4 breakpoints (`sm:`, `md:`, `lg:`, `xl:`). Modals use `items-end sm:items-center` (bottom sheet on mobile, centered dialog on `sm+`).
- **Scroll Behavior:** `scroll-behavior: smooth` on `html` with custom `7px` warm rose-burgundy scrollbar (`#FFF7F5` track, `#E8B7B7` thumb).

## Elevation & Depth

- **`.glass-panel`:** `linear-gradient(145deg, rgba(255, 247, 245, 0.94), rgba(248, 224, 224, 0.72))`, `1px solid rgba(232, 183, 183, 0.65)`, `box-shadow: 0 12px 34px rgba(118, 44, 64, 0.06)`, `backdrop-filter: blur(12px)`.
- **`.glass-card`:** `rgba(255, 255, 255, 0.94)`, `1px solid rgba(232, 183, 183, 0.6)`, `box-shadow: 0 8px 26px rgba(118, 44, 64, 0.05)`.
- **Modal Elevation:** Backdrop `bg-[#2C161D]/45 backdrop-blur-sm` with `shadow-[0_24px_64px_rgba(118,44,64,0.22)]`.

## Shapes

- **Pills & Badges:** `rounded-full` for category tags, capacity/cuisine highlights (`px-2.5 py-1 text-xs`), and primary CTAs.
- **Cards & Modals:** `rounded-2xl` (or `rounded-t-2xl sm:rounded-2xl` for mobile bottom-sheet modals) and `rounded-lg` for icon buttons.

## Components

- **Primary CTA (`.luxury-gradient-btn`):** Gradient burgundy pill/button with `#FFF7F5` text and warm burgundy shadow (`0 10px 26px rgba(118, 44, 64, 0.24)`).
- **Vendor Cards (`src/components/VendorCard.tsx`):** Supports `grid` and `list` layouts with category-specific highlight pills (`bg-[#FFF7F5] border-[#E8B7B7]/80`), save/compare toggles, and quote triggers.
- **Modals (`src/components/ui/Modal.tsx`):** `sm` (`max-w-md`), `md` (`max-w-lg`), `lg` (`max-w-2xl`), `xl` (`max-w-4xl`); Escape-key and backdrop-click dismissible.
- **Motion & Atmospheric Effects:**
  - Global `<MotionConfig reducedMotion="user">` in `src/App.tsx`.
  - Route transitions via `<AnimatePresence mode="wait">` (`PageTransition.tsx`).
  - Ambient background keyframes in `src/index.css`: `.animate-orb-slow` (16s), `.animate-orb-reverse` (20s), `.animate-ribbon-flow` (14s), `.animate-glow-pulse` (6s).

## Do's and Don'ts

- **Do** use the `@theme` CSS custom properties (`--color-burgundy`, `--color-blush`, `--color-offwhite`, `--color-muted-gold`, `--color-espresso`, `--color-rose-muted`) and `.glass-panel` / `.glass-card` / `.luxury-gradient-btn` utilities.
- **Do** keep `Playfair Display` for editorial headings (`h1`–`h3`) and `DM Sans` for UI controls and tabular data.
- **Don't** introduce dark-mode surfaces, cold slate/blue grays, or harsh black shadows (`rgba(0,0,0,...)`); keep shadows tinted with `#762C40`.
- **Don't** bypass `<MotionConfig reducedMotion="user">` when adding new animations.
