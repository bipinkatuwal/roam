# 13 · Ask about this stay chat

Status: done

## Goal

From a property's details page, guests can open a chat-style screen, tap a topic chip to send its question, or type and send a question. The prototype responds locally with sample answer cards, each organized by topic and labeled with its demo source.

## Decisions

- Keep the existing “Ask about policies” and cancellation-policy sheets unchanged. Add a separate “Ask about this stay” card that opens the chat.
- Preserve the public detail URL `/stay/[id]`; move its thin route entry to `stay/[id]/index.tsx` so the chat can live at `/stay/[id]/ask` and remain stacked above the details page.
- Keep chat state and sample replies in memory only. Do not add a backend, network request, persistence, dependency, Sanity content, or schema change.
- Start the screen with a clearly labeled sample exchange. Tapping a topic chip submits that topic's predefined question and local sample reply; sending typed text adds the guest message and a generic demo answer card. Each reply is one compact card per topic with a separate source label.
- Mark sample answers as demo-only and not verified for the selected stay. Do not present them as actual listing or policy facts.
- Use the current Roam Outfit, color, spacing, and radius tokens; use the existing `SymbolView` pattern with cross-platform icon names. The composer uses React Native `TextInput` because `@expo/ui` does not provide a chat composer.
- No design image was attached; compose the screen to match existing Roam screens and preserve safe-area, keyboard, and back-navigation behavior.

## Out of scope

- Live stay or policy answers, backend/API integration, LLM or Jev calls, analytics, persistence, and conversation history across route exits.
- Changes to the Sanity schema, stay data, policy sheets, booking behavior, or unrelated property-detail content.

## Steps

### 1. Add the local chat screen and nested route

Create `src/components/stay-question-chat.tsx` for the local in-memory conversation and `src/app/(protected)/stay/[id]/ask.tsx` as a thin route entry. Move the existing route entry from `src/app/(protected)/stay/[id].tsx` to `src/app/(protected)/stay/[id]/index.tsx`, preserving its `/stay/[id]` URL and behavior. Read the stay ID with the SDK 58 Expo Router local-parameter hook. Build a safe-area-aware screen with native back behavior, scrollable messages, a keyboard-aware composer, a send button using a message icon, and tappable topic chips. Render user questions separately from assistant replies; every assistant reply is a topic answer card with short sample content and a distinct demo source label. Disable send for blank input, clear the draft only after sending, and keep the composer usable with the keyboard open.

### 2. Add the property-details entry point and project memory

Add a distinct “Ask about this stay” card to `src/components/property-details-screen.tsx`, navigating to `/stay/[id]/ask` with the selected stay ID. Keep the existing policy and cancellation cards and their sheet behavior intact. Update `AGENTS.md` to record that this chat route is currently a local demo with clearly labeled sample responses, separate from the exact Sanity-backed policy display.

## Verification

- Run Expo lint and TypeScript checks; confirm route typing recognizes `/stay/[id]/ask`.
- Run an Expo web export to verify the new nested routes resolve and bundle.
- Verify the chat is reachable from a stay detail screen and native back returns to that same detail screen.
- Try each topic chip, a typed question, blank/whitespace input, and multiple consecutive submissions. Confirm each submitted question is followed by a topic answer card with a visible demo source label; chips submit their question immediately; blank input does nothing; and the composer remains usable while the keyboard is open.
- Confirm sample content is visibly identified as demo-only and cannot be mistaken for verified property facts; verify existing policy sheets still display the stay's exact policy text and the detail page's existing behavior is unchanged.
- Test at least one native viewport if a device is available; otherwise report that native keyboard and visual behavior were not verified.

## AGENTS.md updates

- Under **Expo** / **Policy knowledge**: the protected `/stay/[id]/ask` chat is a local-only prototype; all sample answers must be labeled demo-only and are not verified stay facts. The details page's existing Sanity policy sheets remain the source for exact policy text.

## Result

Implemented the local sample chat route, topic chips, per-topic answer cards with demo source labels, message-icon composer, and property-details entry point while preserving the existing policy sheets and detail URL. Expo lint, TypeScript checking, and web export passed; the generated route manifest includes `/stay/[id]/ask`. Native keyboard and on-device interaction were not exercised in this environment.
