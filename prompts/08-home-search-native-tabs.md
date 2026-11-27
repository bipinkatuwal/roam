# 08 · Home discovery and search

Status: done

## Goal

Create the signed-in Home screen to closely follow the attached Roam design, including its greeting, search composer, stay-type chips, and photo-led property cards. Use local sample property data, let guests enter a natural-language request and open a locally filtered Search results screen, and provide Home, Search, Trips, and Profile through Expo SDK 58 NativeTabs.

## Decisions

- Keep `/` as the existing onboarding route. The signed-in experience lives under the protected routes at `/home`, `/search`, `/trips`, and `/account`; the Account screen is labeled Profile in the tab bar.
- Use Expo SDK 58 `NativeTabs` from `expo-router/native-tabs`, with platform-native tab chrome and a Roam yellow Android active indicator. iOS keeps its native selected-tab treatment; NativeTabs does not expose a custom selected background on iOS. The system tab bar replaces the reference’s custom floating glass capsule because NativeTabs owns that platform surface.
- Preserve Clerk protection. Update signed-in redirects after onboarding, email verification, and Google sign-in to `/home`; retain `/account` for profile details and sign-out.
- Keep sample stay records local in a typed fixture. Use fixed remote property-photo URLs through the already-installed `expo-image`; retain the card layout and information if an image fails to load. This is prototype data, not a change to Sanity’s production content ownership.
- Search the local fixture by title, location, stay type, amenities, and intent tags; parse an explicit “under $N” price ceiling as a hard filter and rank remaining matches by matched query terms. An empty query shows the full result set.
- Select “All Stays” by default. Category chips filter the Home feed; submitting the Home search field or tapping its arrow opens Search with the entered query and matching results.
- Keep Home property cards faithful to the reference (rating, location, title, no price); show each nightly price in Search results.
- Use the existing Outfit font, colors, spacing, radius, and motion tokens. Do not add dependencies or edit generated native projects.
- Use near-imperceptible Reanimated CSS press feedback (scale to 0.97 over 120 ms with the established ease-out curve), with reduced-motion support. Keep native navigation transitions and never animate tab switches.
- Trips is a truthful local empty state until booking data exists. Profile reuses the existing protected account screen and Clerk sign-out action.

## Out of scope

- Sanity integration, live inventory, booking/trip persistence, property detail screens, and user-generated search history.
- Reproducing the iOS/Android native tab bar as a custom glass component.
- New authentication, analytics, or image dependencies.

## Steps

### 1. Add local stay data and matching

Create a typed fixture outside `src/app/` with realistic stay records for cabins, beach stays, city homes, and villas. Include stable IDs, title, location, type, nightly price, guest capacity, rating, amenities/tags, and a photo URL. Add a small pure matcher that applies category and parsed price constraints, scores text matches across searchable fields, and returns a deterministic ranked list. Keep the fixture explicitly local so production Sanity remains authoritative.

### 2. Add protected NativeTabs and connect auth destinations

Replace the protected stack navigator with the SDK 58 NativeTabs layout for `home`, `search`, `trips`, and `account`, using SF Symbols and Material Symbols, readable labels, and the brand yellow selected indicator. Keep the existing account route as the Profile tab. Update signed-in redirects in `src/app/index.tsx`, `src/app/(auth)/_layout.tsx`, and the email/Google completion flows in `src/app/(auth)/sign-in.tsx`, `src/app/(auth)/sign-up.tsx`, and `src/app/(auth)/verify.tsx` to land on `/home`; keep the signed-out onboarding and sign-out behavior intact.

### 3. Build Home and Search screens

Add `src/app/(protected)/home.tsx` and `search.tsx`, plus a stay-card component shared by both screens. Recreate the attached layout with Outfit branding, a personalized greeting/avatar, two-line headline, lavender one-sentence search field with submit arrow, wrapped category chips, and full-width photo cards with rating, location, and title. Keep prices out of Home cards to match the reference; show nightly prices in Search results. The search input must support typing, keyboard submit, and the visible arrow; each action opens Search with the same query. Search accepts and preserves route query parameters, allows editing the query, displays ranked matches, and provides a clear empty state and a way to return to the full result set. Use safe-area-aware scrolling, accessible labels/touch targets, and resilient image rendering.

### 4. Add Trips empty state and update project memory

Add `src/app/(protected)/trips.tsx` with a designed, useful empty state and no fake booking action. Update the Roam project memory with the authenticated route/tab destinations and clarify that the fixture is prototype-only while Sanity remains production content authority. Do not alter unrelated authentication or design-system decisions.

## Verification

- Run `npx tsc --noEmit` and `npx expo lint`.
- Verify the Home screen renders the complete attached hierarchy on a portrait viewport and compare an iOS screenshot with the reference; note unavoidable native-tab differences and any image-derived estimates.
- Exercise the sample request “quiet pet friendly cabin with a hot tub under $300 a night”: submit from Home, confirm Search retains the query, returns matching stays under the parsed ceiling, and ranks relevant cabin/amenity matches first.
- Edit the query on Search; verify matching results update, an unmatched request shows the empty state, and clearing the query restores the full fixture.
- Tap each category chip and each native tab; confirm category filtering, Trips empty state, Profile account/sign-out, and no custom tab-switch animation.
- Check keyboard submit/dismiss and tap behavior, image-load failure, long property titles, and accessible control labels. Confirm auth completion routes land on Home and sign-out returns to onboarding.
- If no native simulator is available, record the screenshot check as not run; do not claim visual verification based only on type-check or lint.

## AGENTS.md updates

- Under **Routes**, document the protected `/home`, `/search`, and `/trips` destinations and `/account` as the Profile tab.
- Under **Content**, state that any local stay fixture added for this prototype is sample-only; Sanity remains the production source of property content.

## Result

Implemented the Home and Search experience with protected NativeTabs, local sample stays, ranked phrase matching, budget filtering, editable search, category filtering, and a Trips empty state. Updated auth destinations and project memory. Type-check, lint, local matcher cases, web export, and the signed-out auth redirect were verified; a signed-in native screenshot comparison remains unverified because no native simulator or signed-in Clerk session was available.
