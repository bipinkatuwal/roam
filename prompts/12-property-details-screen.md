# 12 · Property details screen

Status: done

## Goal

Build the protected property-details route to match the attached reference and load the selected stay from the existing public Sanity dataset. Guests can inspect photos, typed listing facts, host information, house rules, and the cancellation policy; the booking CTA only shows a short coming-soon message.

## Decisions

- The user approved native bottom sheets for exact Sanity policy text, nightly price only with no total, the host's available response time instead of an unsupported Superhost claim, and a full-screen app layout without the blurred mockup frame.
- Keep Sanity as the source for every property, host, price, photo, rating, and policy fact. Do not copy screenshot values such as “Free cancellation,” “Full refund up to 7 days,” “Fast Wi-Fi,” “Forest Views,” “Superhost,” or a 24-photo count unless the selected stay's typed data explicitly supports them.
- Live Sanity inspection confirmed the current schema has stay photos, descriptions, amenities, host references, and shared policy references. Hosts have a response time but no Superhost field. Sample policy text is explicitly illustrative; one inspected stay had house rules but no cancellation policy, while another had both. Display policy `exactText` and `sourceNote` verbatim.
- The gallery count is based on the selected stay's actual `photos` array. Use all photos available, with an accessible fallback when none are usable; never hardcode the reference's `24`.
- Exact policy text is opened from the “Ask about policies” and cancellation rows in native bottom sheets. The first sheet lists the stay's available referenced policies, including house rules and cancellation when present. A missing policy is stated as unavailable; no summary or refund claim is invented.
- The host row shows the referenced host's name, portrait, and response-time field when present. Its disclosure opens a host-information sheet with only available Sanity fields. Do not add a Sanity field or alter content.
- The footer shows the selected stay's nightly rate only. No dates, stay length, fees, estimated total, availability, or booking are inferred. “Book this stay” displays “Booking is coming soon.”
- The share control uses the platform share sheet with the stay's Sanity title and location. The heart toggles only local, temporary screen state; persistent or cross-screen favorites are out of scope.
- Tapping a Home stay card or Search result opens the details route for that Sanity document ID. Preserve the existing public paths `/home`, `/search`, `/trips`, and `/account`; stack the details route above the tabs so the detail screen has no tab bar and retains native back navigation.
- Keep the attached screen's shown content only; freeform descriptions, highlights, dates, booking forms, and other unshown sections are out of scope. Use the existing Outfit, spacing, radius, surface, yellow, text, and image-scrim tokens. Proposed image-sampled additions are `propertyPolicySurface` (pale lavender, approximately `#F2EEFF`) and `propertyPolicyAccent` (purple, approximately `#4D2BFF`), mirrored in `src/global.css`; final values are estimates from the reference.
- Development sample stays and sample policies remain visibly identified as fictional/demo content. Production detail queries exclude sample data and inactive stays.
- No new dependency, service, Sanity schema change, content mutation, or generated native project edit.

## Out of scope

- Booking, payment, date selection, availability verification, or a date-based price total.
- A policy Q&A/chat flow; these controls reveal the stay's own exact referenced policy text.
- Superhost verification, changing host/policy schemas, or editing Sanity documents.
- Persistent favorites, Trips integration, and new property-description sections not shown in the reference.

## Steps

### 1. Add a typed live Sanity detail query

Extend `src/data/sanity-stays.ts` with a `StayDetails` model and a by-ID query that projects only the details needed by the screen: title; location; currency and nightly rate; optional rating/review count; guest, bedroom, bed, and bathroom counts if shown; typed amenities and pet policy; all photo URLs, alt text, captions, and credits; sample marker; the referenced host's name, portrait, bio, languages, and response time; and referenced policy IDs, titles, categories, exact text, and source notes.

Parameterize the Sanity document ID. Restrict results to active stays, include sample stays only in development, and return a distinct not-found result for missing or non-visible documents. Map required fields with explicit validation; keep missing optional fields absent rather than inventing defaults. Use the existing public read-only Sanity configuration and `fetch` conventions; do not expose or add credentials.

Add a cancellable `useSanityStayDetails` hook in `src/hooks/` with loading, error/retry, not-found, and content states. Add focused tests for query parameters and sample gating, reference resolution, verbatim policy text, missing optional data, and invalid required data.

### 2. Add protected detail navigation above the native tabs

Change `src/app/(protected)/_layout.tsx` to retain the Clerk guard and host a stack. Add `src/app/(protected)/(tabs)/_layout.tsx` for the existing NativeTabs, and move `home.tsx`, `search.tsx`, `trips.tsx`, and `account.tsx` into that URL-less group without changing their public paths. Add the protected `stay/[id].tsx` route outside the tabs so it pushes above them with native back behavior and no tab bar.

Wire Home cards and Search result rows to pass their Sanity stay IDs to `/stay/[id]`. Keep the Search heart independent from the row-navigation press target. Do not change Search filtering, sorting, or Sanity list behavior.

### 3. Build the reference-matched details screen

Create the screen composition outside `src/app/` and keep the route file as a thin route entry. Use a full-width Sanity photo hero with horizontal paging, dynamic `current / count`, image alt text, and an unavailable-photo fallback. Overlay accessible back, share, and local favorite controls.

Below the hero, reproduce the reference's white content surface: Sanity title and optional rating/review count, city/region, and up to four factual icon attributes drawn from the pet policy and typed amenities. Reuse the Search amenity icon/label mapping where practical. Show no unsupported property claims.

Render the “Ask about policies” and cancellation rows using the approved native-sheet behavior. The all-policies sheet shows each available referenced policy's exact text and source/applicability note; the cancellation row opens only its cancellation policy. If a category is absent, show a clear unavailable state, not a synthetic “free cancellation” claim. Display the development demo disclosure for sample stays and keep the sample policy disclaimers visible.

Render the host row with Sanity-backed identity/response-time details and a host-information sheet. Add the fixed bottom white price/action bar with per-night currency formatting and “Book this stay”; pressing it shows only “Booking is coming soon.” Account for top and bottom safe areas and keep all content scrollable above the sticky bar.

Use the existing design tokens and components for typography, buttons, surfaces, spacing, radii, and press feedback. Add only the two approved screenshot-derived policy colors to `src/theme/colors.ts` and `src/global.css`; do not recreate the attached photo or add dependencies.

### 4. Update project memory

Update `AGENTS.md` to record that protected property details use live Sanity data, policy text is displayed verbatim from per-stay references, detail navigation stacks above NativeTabs, and the detail CTA is not a booking flow. Keep the file under 150 lines.

## Verification

- Run the repository's Expo lint and TypeScript checks, focused Sanity query/mapping tests, and an Expo web export.
- Verify the generated GROQ uses a parameter for the document ID, applies the active/sample visibility rules, resolves host/policy references, and projects all actual photos. Confirm no writes or schema changes occur.
- Exercise a real development sample stay with photos, host, house rules, and cancellation data. Confirm the number of images reflects Sanity; compare policy text and source notes character-for-character with the referenced documents. Test a stay missing a cancellation policy, a missing image/host portrait, a missing optional rating, an unknown ID, a failed request and retry, and production sample exclusion.
- Walk the Home → detail and Search → detail flows; test back, gallery swipes, share, local heart, host sheet, both policy sheets, and the coming-soon CTA. Confirm the tab bar is hidden on details and restored on back.
- Compare a native screenshot to the attached design, checking typography, image crop, overlays, amenities, policy cards, host row, sticky footer, safe areas, and large text. Record image-derived estimates and differences. The current workstation has no connected device, and EAS Simulators previously could not be checked because the repo has no configured EAS project; report native verification as unavailable unless a device becomes available.

## AGENTS.md updates

- Under **Expo** / **Content**: the detail route is protected and stacked above NativeTabs; live details use referenced Sanity host/policy documents, exact policy text, and only supported facts; the booking CTA is informational and does not book.

## Result

Implemented the protected Sanity-backed details route, gallery, policy and host sheets, and coming-soon CTA. Lint, typecheck, focused Sanity tests, and web export passed; a live Sanity MCP query confirmed the sample host and exact policy text and verified production sample exclusion. Native interaction and screenshot comparison remain unverified because no device is available.
