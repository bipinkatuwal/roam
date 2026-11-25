# 04 · Exact onboarding redesign

Status: done

## Goal

Replace the current onboarding approximation with a close-to-pixel implementation of the supplied reference: a three-slide, full-bleed photo carousel with a tall curved white sheet, exact copy hierarchy, reference-positioned brand and skip control, location pill, and two primary actions.

## Findings from the reference

- The reference is a 750 x 1009 style preview. The phone-like outer frame and status bar are presentation context, not app layout. Native status-bar chrome will not be recreated inside the route.
- The first slide shows a real mountain/lake cabin sunset, not a generic forest cabin.
- The brand is `roam` in a heavy geometric weight, approximately 56 px, positioned over the upper-left photo area in dark text.
- The Skip pill is approximately 68 px wide, 44 px tall, white with 10–12 px soft rounding, at the upper-right.
- The photo occupies roughly 62–64% of the app viewport and extends behind the lower white sheet.
- The white sheet overlaps the photo and has one strong continuous-looking top-left/top-right curve. It is not a flat edge or a shallow 12 px card.
- A lavender short progress accent appears above the heading.
- The heading is split as:
  - `Find a stay that`
  - `fits your story`
- The heading is bold, roughly 40 px, near 42 px line height, with a compact -1 px letter spacing.
- The body copy is approximately 20 px/26 px, medium-light gray, with this exact text:
  - `From mountain cabins to oceanfront villas,`
  - `roam helps you find unforgettable stays`
  - `for every kind of trip.`
- The primary button is yellow, full width, capsule-shaped, 56 px tall, with centered `Get started` text and a right-aligned arrow.
- The secondary button is full width, capsule-shaped, 56 px tall, white, bordered, with a Google color mark and `Continue with Google`.
- The primary and secondary buttons are separated by roughly 8–12 px.
- The reference visibly indicates 3 slides, so the implementation will be horizontal paging with 3 pages and a 3-segment progress indicator.
- The app will keep the supplied first-slide copy and imagery, with polished inferred copy and close Unsplash images on slides 2–3.

## Decisions

- Use `expo-image` and `FlatList` horizontal paging or `ScrollView` horizontal paging. The screen remains simple and does not require a gesture dependency.
- Use native safe-area insets and `useWindowDimensions`; do not synthesize a phone frame or status bar.
- Match the reference on a normal 390 x 844 phone:
  - photo/sheet split near 64/36
  - sheet overlap 28–32 px
  - sheet border radii 48–56 px
  - sheet horizontal padding 24 px
  - brand 56 px
  - heading 40 px
  - body 20 px
  - button height 56 px
- Use one shared slide layout and 3 slide datasets.
- Use 3 compact progress segments above the heading: active lavender, inactive light gray.
- Use three close Unsplash mountain/cabin/water photos until exact URLs are supplied.
- Preserve auth routing: every primary or skip action opens `/auth`; Google opens `/auth?intent=google`.
- Do not add fake authentication behavior or provider setup.

## Out of scope

- Recreating the mock phone body, bezel, Dynamic Island, battery/status icons, or screen shadow.
- Implementing real Clerk sessions or credentials.
- Adding additional onboarding pages beyond 3.
- Downloading or embedding Unsplash assets unless a stable local asset is requested later.

## Steps

### 1. Replace the onboarding route with a 3-page slide

Rewrite [src/app/index.tsx](/D:/r/src/app/index.tsx) as a full-screen carousel:

- Outer background stays white.
- Each page owns its own remote photo and no separate card-level background.
- The photo is absolute or fixed to the top and uses `expo-image` cover cropping.
- A subtle dark overlay, without a heavy gradient, keeps the location and brand readable.
- Brand and Skip remain in the top safe-area layer.
- Location pill stays near the bottom-left of the photo.
- The sheet overlaps by 28–32 px with 48–56 px top radii and continuous corners.
- The sheet contains a 3-segment progress accent, heading, body, primary action, and secondary action.
- Preserve the exact first-slide text and the reference button labels.

### 2. Correct typography and layout

- Brand: Outfit 700, 56 px, 60 px line height, dark text, no artificial text shadow.
- Heading: Outfit 700, 40 px, 42 px line height, -1 px letter spacing.
- Body: Outfit 400, 20 px, 26 px line height, `#687290`.
- Primary and secondary button text: Outfit 600, 18 px and 17 px.
- Button arrow: real right-arrow SymbolView, right inset 20–24 px.
- Location: Outfit 500, 16 px, white on 78% dark capsule.

### 3. Add the 3-page state and interaction

- Use horizontal paging with `ScrollView` for a small, predictable implementation.
- Track `activeSlide` with `onMomentumScrollEnd`.
- Page width is the window width.
- Snapping is `pagingEnabled`.
- Hide native scroll bars.
- Update progress segments as the active page changes.
- Put each page's primary and Google actions after the copy.

Slide 2 copy and photo:
- Title: `Find a place that / feels like yours`
- Body: `From coastal homes to quiet city escapes, discover stays that match how you travel.`

Slide 3 copy and photo:
- Title: `Stay somewhere / worth remembering`
- Body: `Explore distinctive stays, local favorites, and unforgettable places made for every kind of trip.`

These are polished placeholders only because unseen reference content was not provided.

### 4. Improve the Google brand mark

- Replace the single blue `G` text implementation with a recognizable Google G asset if an existing asset can be licensed locally.
- Keep a text fallback only until the asset is available.
- Preserve the bordered 56 px button layout.

### 5. Keep auth routing

- Skip and Get started route to `/auth`.
- Google routes to `/auth?intent=google`.
- Authentication remains a custom entry pending Clerk setup.

## Verification

- Run `npx tsc --noEmit`.
- Run `npx expo lint`.
- Run `npx expo-doctor`.
- Start Expo and open `/`.
- Verify native and web horizontal paging across all 3 slides.
- Capture normal and short-screen screenshots.
- Compare slide 1 against the reference:
  - brand placement and weight
  - photo crop
  - location-pill position
  - sheet overlap and top radii
  - heading wrapping
  - body line breaks
  - button height, width, spacing, and arrow
  - progress segment count and active state
- Verify `/auth` navigation from each action.
- Verify no status-bar widgets or phone frame are drawn.

## AGENTS.md updates

- Onboarding is a 3-slide horizontal carousel.
- Slide 1 uses exact supplied copy; slides 2–3 use clearly labeled placeholder copy/photos.
- Native status-bar chrome is never recreated inside app routes.
- Remote travel photos use `expo-image`.

## Result

The onboarding route now uses a 3-page horizontal carousel, reference-shaped curved sheet, exact first-slide copy, dark geometric brand, 3-part progress indicator, Unsplash hero photos, native location pill, and the Google brand asset. Native status-bar chrome is left to the device.
