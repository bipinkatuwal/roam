# 05 · Reference onboarding component architecture

Status: done

## Goal

Rebuild onboarding from the supplied reference implementation, using shared wordmark, Google mark, location pill, page dots, sheet curve, UI components, NativeWind styling, Liquid Glass, Reanimated, and the `/sign-in` and `/sign-up` routes.

## Decisions

- Replace the existing `/auth` route with separate `/sign-in` and `/sign-up` routes.
- Route Get started to `/sign-up`; Continue with Google to `/sign-in`; Skip to `/sign-in`.
- Preserve the supplied 3-slide horizontal carousel and exact first-slide copy.
- Use `expo-glass-effect` for Skip when Liquid Glass is available; fall back to the existing glass color token.
- Use `expo-image` for remote slide photography and keep existing Unsplash images.
- Use `nativewind/styled` for third-party `expo-image` and `expo-glass-effect` components.
- Implement shared primitives under `src/components/` and `src/theme/`.
- Keep the current custom authentication approach; do not add Clerk or secrets.
- Map `/auth` to redirect to `/sign-in` or remove it only after verification.

## Out of scope

- Real Clerk OAuth or email authentication.
- Provider credentials or secret configuration.
- Native generated `ios/` or `android/` edits.
- Additional onboarding copy or unseen design screens.

## Steps

### 1. Add shared theme and UI primitives

- Create a one-entry theme UI surface in `src/components/ui/` as named exports for `Text` and `Button`.
- Add variants and props matching the reference: `hero`, `lead`, `button`, `buttonSecondary`, primary/secondary variants, optional icons, loading, disabled, pressed, style override, and accessibility states.
- Preserve and extend `src/theme/` spacing, radius, typography, motion, and colors.

### 2. Add onboarding primitives

- `src/components/brand/wordmark.tsx`: the dark geometric `roam` wordmark.
- `src/components/onboarding/google-mark.tsx`: multicolor Google mark using an asset or SVG-compatible implementation.
- `src/components/onboarding/location-pill.tsx`: location capsule with a native location symbol.
- `src/components/onboarding/page-dots.tsx`: active/inactive horizontal segments.
- `src/components/onboarding/sheet-curve.tsx`: curved white surface that overlaps the photo.
- `src/components/onboarding/slides.ts`: slide data and three Unsplash image sources.

### 3. Rebuild onboarding

- Replace [src/app/index.tsx](/D:/r/src/app/index.tsx) with the reference structure: full-bleed `ScrollView` pager, absolute header, liquid-glass/fallback Skip, location pill, absolute sheet, PageDots, FadeIn text, and primary/secondary buttons.
- Track active page from `contentOffset.x / width`.
- Keep native status-bar chrome untouched.
- Preserve 3-slide behavior and reference proportions.
- Use safe-area insets for the header and bottom sheet.

### 4. Replace auth routing

- Add [src/app/sign-in.tsx](/D:/r/src/app/sign-in.tsx).
- Add [src/app/sign-up.tsx](/D:/r/src/app/sign-up.tsx).
- Add [src/app/auth.tsx](/D:/r/src/app/auth.tsx) as a redirect compatibility route.
- Reuse the custom auth entry UI with create-account/sign-in intent; do not fake account creation.
- Add back navigation that falls back to `/` when no history exists.

### 5. Reuse in native and web

- Use native `@expo/ui` rules where platform controls are appropriate.
- Keep Liquid Glass behind availability detection and preserve an opaque fallback.
- Use native symbols on iOS/Android and avoid SVG-only icon assumptions.

## Verification

- Run `npx tsc --noEmit`.
- Run `npx expo lint`.
- Run `npx expo-doctor`.
- Start the Expo app on web and a native device/simulator.
- Verify the 3-page pager updates dots and copy.
- Verify Liquid Glass on supported platforms and fallback on unsupported platforms.
- Verify Skip -> `/sign-in`, Get started -> `/sign-up`, and Google -> `/sign-in`.
- Verify deep links `/sign-in`, `/sign-up`, and `/auth`.
- Screenshot onboarding and compare the photo, brand, curve, dots, copy, buttons, and safe areas against the reference.

## AGENTS.md updates

- Onboarding shared primitives live under `src/components/brand/`, `src/components/onboarding/`, and `src/components/ui/`.
- Authentication entry routes are `/sign-in` and `/sign-up`; `/auth` is compatibility-only.
- Liquid Glass is availability-gated with a local fallback.

## Result

The onboarding screen now follows the supplied reference architecture: the image pager changes only the hero/photo and the active slide copy, while the curved white sheet and action buttons remain fixed. `/sign-up`, `/sign-in`, and `/auth` routes are available, and Liquid Glass is used with a fallback when unavailable.
