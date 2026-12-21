---
name: UTSAVLY
description: Editorial luxury celebration marketplace in Burgundy, Blush Pink, and Ivory.
colors:
  burgundy: "#AC0041"
  burgundy-deep: "#660C24"
  burgundy-hover: "#850E2E"
  burgundy-bright: "#CB0149"
  blush: "#ECAA9D"
  offwhite: "#FFF5EF"
  surface-white: "#FFFAFA"
  muted-gold: "#FFB446"
  espresso: "#35121A"
  espresso-soft: "#5F2434"
  rose-muted: "#8F5265"
  rose-text: "#713F4A"
typography:
  display:
    fontFamily: '"Playfair Display", Georgia, serif'
    fontSize: "clamp(2rem, 4vw, 3.5rem)"
    fontWeight: 600
    lineHeight: 1.15
  title:
    fontFamily: '"Playfair Display", Georgia, serif'
    fontSize: "1.25rem"
    fontWeight: 600
    lineHeight: 1.3
  body:
    fontFamily: '"DM Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: '"DM Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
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

The web palette comes from the supplied wedding photograph. [View all 24 swatches](utsavly-palette.svg) or [download the RGB and hex values](utsavly-palette.csv).

## Colors

The web app defines named colors in [index.css](../apps/web/src/index.css). The [theme adapter](../apps/web/src/components/ui/theme.ts) maps shared control colors to those web tokens. Expo keeps the shared defaults.

- Use wine (`#850E2E`) for the hero heading and brand details. Raspberry (`#AC0041`) and hibiscus (`#CB0149`) form the primary action gradient.
- Use petal blush (`#FCE2D7`) for the navigation and outer background, peach cream (`#FFF5EF`) for page content and porcelain (`#FFFAFA`) for elevated surfaces.
- Espresso (`#35121A`) is the main text color. Mulberry (`#713F4A`) works for secondary labels. Use cream for small text on raspberry.
- Reserve marigold (`#FFB446`) for decorative highlights and dark panels. Use the evening colors sparingly in ambient gradients.

## Typography

- **Display & Editorial (`--font-display`):** `"Playfair Display", Georgia, serif` — applied automatically to `h1`, `h2`, `h3`, and `.font-serif-editorial` (e.g., modal titles `text-xl font-semibold text-wine`).
- **UI & Body (`--font-sans`):** `"DM Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif` — applied globally to `html` with `antialiased` rendering.
- **Hierarchy:** Editorial serif for emotional/section headings; `DM Sans` (`text-xs` to `text-base`) for dense marketplace metadata, pricing (`₹`), capacity pills, and dashboard tables.

## Layout

- **Page Shell (`src/App.tsx`):** `min-h-screen flex flex-col bg-cream text-ink` with sticky `Navbar`, `flex-1` `<main>`, and `Footer`.
- **Responsive Breakpoints:** Standard Tailwind v4 breakpoints (`sm:`, `md:`, `lg:`, `xl:`). Modals use `items-end sm:items-center` (bottom sheet on mobile, centered dialog on `sm+`).
- **Scroll Behavior:** `scroll-behavior: smooth` on `html` with custom `7px` warm rose-burgundy scrollbar (`#FFF5EF` track, `#ECAA9D` thumb).

## Elevation & Depth

- **`.glass-panel`:** `linear-gradient(145deg, rgba(255, 245, 239, 0.94), rgba(252, 226, 215, 0.72))`, `1px solid rgba(236, 170, 157, 0.65)`, `box-shadow: 0 12px 34px rgba(133, 14, 46, 0.06)`, `backdrop-filter: blur(12px)`.
- **`.glass-card`:** `rgba(255, 250, 250, 0.94)`, `1px solid rgba(236, 170, 157, 0.6)`, `box-shadow: 0 8px 26px rgba(133, 14, 46, 0.05)`.
- **Modal Elevation:** Backdrop `bg-[#35121A]/45 backdrop-blur-sm` with `shadow-[0_24px_64px_rgba(118,44,64,0.22)]`.

## Shapes

- **Pills & Badges:** `rounded-full` for category tags, capacity/cuisine highlights (`px-2.5 py-1 text-xs`), and primary CTAs.
- **Cards & Modals:** `rounded-2xl` (or `rounded-t-2xl sm:rounded-2xl` for mobile bottom-sheet modals) and `rounded-lg` for icon buttons.

## Components

- **Primary CTA (`.luxury-gradient-btn`):** Gradient burgundy pill/button with `#FFF5EF` text and warm burgundy shadow (`0 10px 26px rgba(133, 14, 46, 0.24)`).
- **Vendor Cards (`src/components/VendorCard.tsx`):** Supports `grid` and `list` layouts with category-specific highlight pills (`bg-cream border-shell/80`), save/compare toggles, and quote triggers.
- **Modals (`src/components/ui/Modal.tsx`):** `sm` (`max-w-md`), `md` (`max-w-lg`), `lg` (`max-w-2xl`), `xl` (`max-w-4xl`); Escape-key and backdrop-click dismissible.
- **Motion & Atmospheric Effects:**
  - Global `<MotionConfig reducedMotion="user">` in `src/App.tsx`.
  - Route transitions via `<AnimatePresence mode="wait">` (`PageTransition.tsx`).
  - Ambient background keyframes in `src/index.css`: `.animate-orb-slow` (16s), `.animate-orb-reverse` (20s), `.animate-ribbon-flow` (14s), `.animate-glow-pulse` (6s).

## Do's and Don'ts

- **Do** use the `@theme` CSS custom properties (`--color-burgundy`, `--color-blush`, `--color-offwhite`, `--color-muted-gold`, `--color-espresso`, `--color-rose-muted`) and `.glass-panel` / `.glass-card` / `.luxury-gradient-btn` utilities.
- **Do** keep `Playfair Display` for editorial headings (`h1`–`h3`) and `DM Sans` for UI controls and tabular data.
- **Don't** introduce dark-mode surfaces, cold slate/blue grays, or harsh black shadows (`rgba(0,0,0,...)`); keep shadows tinted with `#850E2E`.
- **Don't** bypass `<MotionConfig reducedMotion="user">` when adding new animations.

## Component architecture

The [shared package](../packages/shared/src/design.ts) owns palette, semantic roles, spacing, type sizes, radii, elevations, motion durations and action variants. Keep React DOM, browser globals and React Native imports out of this package. Both clients import from `@utsavly/shared`. [Formatting](../packages/shared/src/format.ts) accepts display rupees, not payment amounts in paise. Use calendar dates or timestamps with explicit offsets. Dates display in Asia/Kolkata.

| Concern    | Web                                                                                                                                                          | Expo                                                                                                                           |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------ |
| Theme      | [Theme adapter](../apps/web/src/components/ui/theme.ts) sets CSS variables before render. [Styles](../apps/web/src/components/ui/controls.css) consume them. | [Native controls](../apps/mobile/components/ui/index.tsx) read typed values in StyleSheet.                                     |
| Layout     | Semantic elements, Surface and [AuthPanel](../apps/web/src/components/AuthPanel.tsx)                                                                         | Screen with safe areas and keyboard-aware scrolling, Surface and Typography                                                    |
| Actions    | Button defaults to a non-submitting button. Use explicit submit in forms. Chip reports pressed state.                                                        | Button uses Pressable and reports disabled, busy and selected states. Chip uses the same action roles.                         |
| Input      | TextField, SelectField and PasswordField connect generated IDs, labels, hints and validation messages.                                                       | TextField provides a persistent label, focus treatment, accessibility hint and error announcement. Use Chip for short choices. |
| Feedback   | Notice supports info, warning, success and error. SafeImage preserves an accessible name on missing media.                                                   | Notice shares semantic tones. Show errors alongside retry. Do not discard stale data silently.                                 |
| Dialog     | [Modal](../apps/web/src/components/ui/Modal.tsx) uses a native dialog, focus return, keyboard containment, backdrop dismissal and mobile sheet sizing.       | Dialog uses a native modal, back handling, accessibility escape and a scrollable body.                                         |
| Typography | Playfair Display and DM Sans with existing fallback stacks                                                                                                   | System body text with Georgia on iOS and platform serif on Android. Allow text scaling.                                        |

Use primary for the main action, secondary for an alternative, quiet for supporting controls and danger for destructive actions. Always describe the effect in text. Give busy buttons a progress label. Use field errors for correctable input and a notice for page-level status. Leave data fetching, decisions and navigation in screens. A component may keep local presentation state such as password visibility.

### Using the controls

Web example from a page under `apps/web/src/pages`

```tsx
import { Button, TextField } from "../components/ui/controls";

<form onSubmit={save}>
  <TextField
    label="Event name"
    value={name}
    onChange={(event) => setName(event.target.value)}
    error={nameError}
    required
  />
  <Button type="submit" busy={saving}>
    {saving ? "Saving…" : "Save event"}
  </Button>
</form>;
```

Expo example from a route under `apps/mobile/app`

```tsx
import { Button, Screen, TextField } from "../components/ui";

<Screen>
  <TextField
    label="Event name"
    value={name}
    onChangeText={setName}
    error={nameError}
  />
  <Button onPress={save} busy={saving}>
    {saving ? "Saving…" : "Save event"}
  </Button>
</Screen>;
```

### Verification and adoption

- Change the shared semantic value once. Lengths are expressed in logical units. Web converts to rem at a 16px baseline. Motion stays in milliseconds. New controls target at least 48 logical units. Gold and blush are decorative on light backgrounds.
- Run `npm run check` for token contrast, formatting behavior, typing, builds and existing tests. With the local stack running, `npm run test:e2e` checks interaction and accessibility on the Vite screens. Run `npm run test:mobile:preview` to export Expo Web and exercise the same mobile component tree with synthetic responses.
- Build Android and iOS bundles separately. Follow [native testing instructions](local-stack.md) for device tests. Browser checks cannot establish TalkBack, VoiceOver, actual safe-area insets or native keyboard behavior.
- The two account screens, event creation, marketplace feedback, global dialog and native locality screen provide examples. Existing custom dashboard layouts and feature-specific forms migrate incrementally. Keep their existing behavior and replace duplicated styling as each screen is revised.
