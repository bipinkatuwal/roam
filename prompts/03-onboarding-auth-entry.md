# 03 · Onboarding and authentication entry

Status: done

## Goal

Replace the temporary design-system catalog with the attached full-screen onboarding experience. The user can skip onboarding or continue through a primary signup action into an authentication entry screen.

## Decisions

- Use a fixed Unsplash remote cabin/mountain image for the hero, loaded by `expo-image` rather than a web `<Image>`.
- Use a static Unsplash URL with a conservative crop and fall back to the existing surface color while loading or if the image fails.
- Keep the full-bleed photo above the rounded white content sheet, with the reference's `"Whistler, BC"` location capsule near the lower part of the image.
- Use the existing Outfit type ramp and Roam tokens. Match the reference values where the image establishes them:
  - Brand size: 56 px, bold.
  - Heading: 40 px, bold, approximately 42 px line height.
  - Body: 20 px at 26 px line height.
  - Primary yellow: `#FFC33F`.
  - Surface white: `#FFFFFF`.
  - Text secondary: `#687290`.
- Keep the phone status bar and device chrome illustrative only; do not redraw platform status-bar widgets.
- Hide the Expo Router stack header on onboarding and auth entry routes.
- Add a custom `/auth` route with the project's existing custom-auth direction: a clear email/Google entry choice, with no simulated success or fake provider login.
- "Get started" navigates to `/auth` as a signup intent.
- "Continue with Google" navigates to `/auth/google`, or to `/auth` if Google OAuth is not configured yet.
- "Skip" navigates to `/auth` so it does not strand the guest on onboarding.
- Clerk remains the intended auth source of truth, but no dependency or secret configuration will be added until Clerk setup is explicitly available. The auth route can present a real disabled/pending state if provider setup is absent, rather than pretending login succeeded.

## Out of scope

- Implementing Clerk providers, tokens, sessions, API routes, or environment keys.
- Building the search, stay listing, booking, policy, or account screens.
- Adding a carousel or multiple onboarding pages.
- Persisting an onboarding-completed flag unless explicitly requested.
- Downloading or committing an Unsplash asset when a remote URL meets the design requirement.

## Steps

### 1. Add reusable onboarding primitives

Update [src/components/button.tsx](/D:/r/src/components/button.tsx) only if the Google button needs icon composition. Keep the existing visual contract and style override behavior. Add no one-off duplicate button implementation.

Add a small Google brand mark using a native icon or local asset if available; do not recreate the multicolor logo as drawn UI. If no supplied asset exists, show an explicit text-only Google row and mark the missing logo as an asset gap.

### 2. Build the onboarding route

Replace [src/app/index.tsx](/D:/r/src/app/index.tsx) with a full-screen onboarding screen:

- Root `View` with the photo covering the upper 64–68% of the viewport.
- Expo `Image` with a real Unsplash URL and `contentFit="cover"`.
- Subtle top gradient or dark overlay for text contrast.
- `roam` brand in the upper-left over the photo.
- Skip pill in the upper-right.
- Location pill above the bottom sheet.
- White sheet starting around 52–58% of the viewport height with the reference's pill/radius treatment.
- Small lavender progress accent.
- Heading, body copy, primary yellow `Get started` button, and bordered `Continue with Google` button.
- Use safe-area-aware top/bottom layout and keep actions reachable on small devices.

### 3. Add the authentication entry route

Create [src/app/auth.tsx](/D:/r/src/app/auth.tsx) as a custom auth entry. Preserve the project's existing visual system and provide:

- `Sign in` / `Create account` choice.
- Email entry and primary continue action.
- A Google continue action.
- A clear configuration state explaining when Clerk is not yet configured.
- Back navigation to onboarding.

Do not present fake account creation. Provider-ready behavior can be filled in once Clerk configuration is available.

### 4. Connect actions

Configure [src/app/_layout.tsx](/D:/r/src/app/_layout.tsx) to hide the stack header for `/` and `/auth`. Route "Get started", "Skip", and "Continue with Google" explicitly with Expo Router.

If `/auth/google` is not implemented, route Google to `/auth` with query intent `google=true` and preserve a visible pending/configuration state.

### 5. Responsive and accessibility pass

Use `useWindowDimensions`, safe-area insets, dynamic text, hit targets of at least 44 px, and scroll/flex fallbacks for short screens. Verify reduced text-size and large system text do not push the buttons below the viewport. Add accessible labels and roles to Skip, location, primary, and Google actions.

## Verification

- Run `npx tsc --noEmit`.
- Run `npx expo lint`.
- Run `npx expo-doctor`.
- Start Expo and open the `/` route on web and a native device/simulator.
- Confirm the Unsplash image loads, has a fallback, and does not trigger a blank/white root layout.
- Confirm `/`, Skip, Get started, and Google all produce in-app navigation.
- Confirm `/auth` back navigation works and no fake authentication succeeds.
- Screenshot the onboarding screen and compare:
  - Brand position
  - Photo-to-sheet proportions
  - Heading wrapping
  - Location pill position
  - Button sizes and gaps
  - Safe-area behavior
- Report which visual values were estimated from the reference.

## AGENTS.md updates

- Add the onboarding route as `/` and auth entry as `/auth`.
- Use `expo-image` for remote photography.
- Authentication remains blocked until Clerk setup and secrets are available.

## Result

The `/` route now presents the full-bleed Unsplash cabin onboarding experience and routes Skip, Get started, and Google into `/auth`. The `/auth` route provides an in-app custom auth entry with email validation and a clear pending-authentication state.
