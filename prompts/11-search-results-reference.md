# 11 · Search results reference design and Sanity

Status: done

## Goal

Rebuild `/search` to closely match the attached Roam search-results reference and keep it backed by the existing public Sanity dataset. Guests can edit a search, refine exact filters, sort results, and toggle saved hearts in the current screen session.

## Decisions

- The reference is a narrow white mobile screen with a compact top row: circular back control, pale-gray rounded search input with a magnifying-glass icon, and a sliders control.
- Below the search row is a horizontal pill strip. The reference shows `Cabins` selected in lavender, then `Under $300`, `Pet Friendly`, and `Quiet` as light-gray chips. These controls are real quick filters; their selected styles and result count reflect the query. The strip scrolls horizontally when active filters exceed the available width.
- The result-summary row shows the live Sanity result count at left and `Sort by Best match` with a disclosure chevron at right. Never copy the reference's illustrative `124 stays`: the existing dataset has 30 synthetic records. For `Cabins in California`, the current development dataset returns 7 before optional quick filters.
- Results are compact horizontal rows: a square rounded stay photo on the left; on the right, a two-line title, city/region, optional rating and review count, up to two factual amenity/pet badges, and an emphasized nightly rate followed by `/ night`. A circular heart control sits at the row's upper-right.
- Use only the stay's Sanity fields for title, location, price, photos/alt text, average rating, review count, amenities, and pet policy. Omit optional details when absent; do not infer them. Sample ratings and reviews are synthetic and must remain covered by a visible `Demo · fictional sample stays` disclosure in development.
- The top content and result rows scroll together in a `FlatList`; the existing signed-in NativeTabs remain fixed at the bottom. Keep the existing app route and visual identity; the screenshot's outer device/background framing is not part of the screen.
- Search editing uses the current query text, debounce, typed parsing, and Dataset Embeddings ranking for soft intent. Price, stay type, place, guest capacity, pet policy, and amenities remain parameterized GROQ filters.
- The sliders control opens an `@expo/ui` universal `BottomSheet`. It edits stay type, maximum nightly price, pet policy, and amenities in a draft; Apply submits the exact filters and Clear resets them. The price uses an accessible stepped slider. Quick chips update their filter immediately.
- Sort choices are `Best match`, `Price: low to high`, and `Highest rated`. Best match preserves Sanity's semantic score order; other modes request deterministic typed-field ordering from Sanity.
- Stay rows do not navigate to details in this task because no details route exists. Heart buttons toggle per-screen in-memory state; cross-session persistence and Trips integration are out of scope.
- Back returns to the previous route, falling back to `/home` when Search was opened directly from a tab.
- Use existing Outfit typography, spacing, radius, surface, and yellow tokens. The supplied reference's sampled chip colors are approximately active lavender `#AE9DED` and neutral gray `#EAECF0`; add these as named Search tokens in the existing theme (and matching `global.css` variables) rather than changing colors used by Home. Screenshot-derived measurements are estimates and should be compared visually after implementation.
- No Sanity schema changes, new packages, generated native project edits, or new service.

## Out of scope

- Stay details, booking, dates/availability, persistent favorites, and Trips integration.
- Changing the Sanity schema or dataset records.
- Claiming sample ratings, photos, prices, or review counts are real.

## Steps

### 1. Extend the Sanity result shape

In `src/data/sanity-stays.ts`, include the Sanity fields required by the list row (`reviewCount`, `amenities`, and `petPolicy`) in the typed projection and mapped stay model. Extend the query plan to accept the Search filter state and sort mode while keeping every exact value parameterized. Preserve the existing Home query behavior and keep the semantic-ranking projection restricted to stay-local title and discovery text. Update `src/hooks/use-sanity-stays.ts` only as needed so its request key tracks all result-affecting filters and sorting.

### 2. Build the reference Search screen

Replace the current Search composition in `src/app/(protected)/search.tsx` with the compact search/back/filter header, quick filter chips, live count/sort row, and vertically scrolling horizontal result rows. Add a dedicated result-row component outside `src/app/` so the existing Home `StayCard` remains unchanged. Use `expo-image` for Sanity photos, `expo-symbols` with iOS and Android glyphs for icons, existing theme tokens, and the existing NativeTabs. Add the two screenshot-derived Search color tokens to `src/theme/colors.ts` and `src/global.css`.

Implement the native filter sheet with `@expo/ui`'s universal `BottomSheet` and `Slider`; keep edits as a draft until Apply, support Clear, and dismiss on hardware/back/outside actions per the SDK 58 API. Implement the native sort menu with the selected ordering applied to live Sanity results. Make chips, back, filters, sorting, hearts, and search submission accessible and functional.

Retain loading, error/retry, empty, and content states. Show the development-only fictional-sample disclosure without presenting synthetic data as real. Do not create a details route.

### 3. Update lasting project memory

Update `AGENTS.md` to record the reference Search behavior, the Sanity fields now used by its result rows, typed-filter/embedding separation, and the session-only heart behavior. Keep the file under 150 lines.

## Verification

- Run app lint and `npx tsc --noEmit`.
- Verify query parsing and query construction for `Cabins in California`, then apply `Under $300`, `Pet Friendly`, and `Quiet`; confirm typed constraints are parameterized and quiet is used only for semantic ranking.
- Query Sanity with that exact filter combination and verify every result satisfies the exact price, pet, category, and place constraints. Confirm `Best match`, price, and rating ordering use the intended fields.
- Test result mapping for present and missing optional image, rating, and review-count values; check long titles, missing photos, zero results, loading, failure, and retry.
- Test quick chips, filter draft/apply/clear, sort changes, heart toggles, keyboard submission, and back/dismiss behavior.
- Build the Expo web app and visually compare its Search screen screenshot to the attached reference, including narrow-screen sizing and the fixed tabs. Use an iOS simulator if one is available; this workstation is Windows.
- Verify Home's card behavior and query are unchanged.

## AGENTS.md updates

- Under **Content** / **Rules**: Search result rows use typed Sanity fields and public live content; exact filters stay in parameterized GROQ, semantic intent only ranks; sample records remain visibly labeled in development and excluded from production.
- Record that Search favorites are session-only and that result-card navigation is deferred until a stay-details feature is approved.

## Result

Implemented the reference-matched Sanity Search list, exact filters, sort modes, draft filter sheet, session-only favorites, and live result fields. Lint, typecheck, focused query/mapping tests, web export, and a live Sanity constraint query passed. Visual comparison could not be completed because the browser was redirected to Clerk sign-in without an authenticated session; the workstation has no iOS simulator.

Follow-up interaction fix: removed the full-screen `Host` around the filter `BottomSheet` and bridged its React Native content with `RNHostView`. Replaced the platform-dependent sort `Picker` with an inline trigger and a native sort sheet. Native-device verification remains pending; no local device is connected, and the repository is not linked to an EAS project for Expo Simulators.
