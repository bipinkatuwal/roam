# 02 · Roam design system

Status: done

## Goal

Create the Roam visual foundation from the attached reference and make it reusable across screens through NativeWind CSS variables, named text styles, and shared components.

## Decisions

- Use Outfit as the geometric sans replacement selected for the reference typography.
- Install the Expo-compatible Outfit font package and load Regular, Medium, Semibold, and Bold weights at the root layout.
- Keep NativeWind v5 as the styling engine. Define tokens in `src/global.css` and expose a small TypeScript theme entry point for values shared with React Native components.
- Derive colors from the reference: primary yellow `#FFC33F` or `#FFCC45` as the brand action color, text primary `#0B091A`, text secondary `#687290`, surface white `#FFFFFF`, surface gray `#F5F7FC`, and border gray `#E5E7EB`.
- Derive spacing on a 4-point grid with `2, 4, 8, 12, 16, 20, 24, 32, 48` as needed by the reference.
- Use radii from the reference: small `8`, medium `12`, large `16`, and full pills `9999`; continuous curves on native where supported.
- Build shared primitives for `ThemedText`, `Button`, `Input`, `FilterChip`, `Badge`, `IconButton`, `Toggle`, and `Alert`. Promote only structures explicitly shown repeatedly and keep each API variant/size/state/style-oriented.
- Use SF Symbols/Material-native icon conventions when implementing components; no emoji iconography.
- Preserve existing NativeWind setup, Expo Router structure, and the generated font declarations.
- The attached image is a style-board reference, not a complete screen spec. Implement the tokens and primitives rather than a one-off mock that changes the existing routes.

## Out of scope

- Rebuilding the entire 15-panel style board as a separate demo route.
- Porting every future app screen at once.
- Replacing the existing `@expo/ui` native controls speculatively.
- Custom icon assets or property photography.
- Dark-mode variants beyond the app's existing automatic system appearance setting.

## Steps

### 1. Load the Outfit font family

Install `@expo-google-fonts/outfit` through the Expo-compatible package workflow. Load Outfit regular, medium, semibold, and bold at the root layout with `expo-font`. Keep font loading non-blocking only if the existing splash flow requires it; otherwise render after fonts are ready.

### 2. Expand the global NativeWind theme

Update `src/global.css` with CSS custom properties for brand, text, surface, border, glass, status, and shadow tokens. Add Tailwind theme mappings and typography utility families for `font-outfit` and weight utilities as supported by NativeWind v5/Tailwind v4.

### 3. Add the TypeScript theme entry point

Create `src/theme/` with `colors.ts`, `spacing.ts`, `typography.ts`, `radius.ts`, `shadows.ts`, `motion.ts`, and `index.ts`. Keep static values in one entry point; use semantic React Native colors only where platform adaptation is required. Ensure no second styling source is created.

### 4. Add reusable text and control primitives

Create `src/components/themed-text.tsx`, `button.tsx`, `input.tsx`, `filter-chip.tsx`, `badge.tsx`, `icon-button.tsx`, `toggle.tsx`, and `alert.tsx`. Define primary/secondary/destructive variants where real states occur in the reference, pressed/disabled/loading states, style overrides merged last, accessibility roles and states, and readable dynamic type behavior.

### 5. Replace the NativeWind smoke screen

Turn [src/app/index.tsx](/D:/r/src/app/index.tsx) into a concise design-system preview that demonstrates the typography ramp, palette, primary and secondary buttons, input states, chips, badges, toggle, and success/error alerts. This is verification content, not a final product screen.

## Verification

- Run `npx tsc --noEmit` and `npx expo lint`.
- Run `npx expo-doctor` and confirm dependencies remain SDK-compatible.
- Start Expo with a cleared cache and verify Outfit loads without font fallback warnings.
- Open the web target and a native simulator if available.
- Compare hierarchy, contrast, spacing, radii, pressed feedback, focus, disabled, loading, and alert states against the attached reference.
- Confirm all repeated colors, spacing, radii, font sizes, and shadows come from `src/theme` or CSS variables rather than ad-hoc literals.
- Keep a screenshot in session artifacts for visual comparison; estimate which values were derived from the image in the final report.

## AGENTS.md updates

- Outfit is the app font family for the design system.
- Shared visual values live in `src/global.css` and `src/theme/`; screens compose shared components instead of redefining visual values.
- Repeated interactive primitives live in `src/components/`.

## Result

The Roam design foundation is implemented with Outfit typography, reference-derived colors and spacing, radii, shadows, and shared text, button, input, filter, badge, toggle, icon, and alert components. The index route is a focused component preview.
