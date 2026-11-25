# 06 · Mocked sign-up, verification, and sign-in

Status: done

## Goal

Replace the temporary auth entry with the attached Roam account screen and build a complete mocked sign-up, email verification, and sign-in flow with native form interactions.

## Decisions

- Match the attached signup design as the visual source of truth:
  - Back circle at the upper-left.
  - Roam wordmark at the upper-right.
  - `Create` / `your account` in two bold lines.
  - Supporting copy in the reference's muted text color.
  - Full-name, email, and password rows in grouped rounded-corner fields.
  - Primary yellow `Create account` button with an arrow.
  - `or` divider.
  - Google and Apple bordered buttons.
  - Bottom `Already have an account? Sign in`.
- Use the existing Outfit type, yellow, white, surface-gray, border-gray, and muted text tokens.
- Use native-style text fields with icons, keyboard types, password visibility, validation, and focused borders.
- Sign-up submits to `/verify`.
- Verification is a 6-digit code screen matching the same auth layout:
  - Title `Verify your email`.
  - Supporting text naming the entered email.
  - Six individual code cells or one native code input.
  - Resend code action.
  - Yellow verify action.
  - Back to sign-up.
- Sign-in mirrors the reference hierarchy:
  - Back circle and wordmark.
  - `Welcome back`.
  - Email and password fields.
  - Password visibility toggle.
  - Yellow `Sign in`.
  - Google and Apple alternatives.
  - `New to roam? Create account`.
- Keep authentication mocked:
  - Sign-up validates nonempty name, valid email, and password length.
  - Verification accepts any 6-digit code and transitions to a success state.
  - Sign-in validates email/password and transitions to a success state.
  - Google and Apple actions show a mock success state rather than provider OAuth.
- After mocked success, show an in-screen success state and provide actions to return to sign-in or sign-up. Do not invent a home route.
- Routes: `/sign-up`, `/verify`, `/sign-in`, and compatibility `/auth` redirects to `/sign-in`.

## Out of scope

- Clerk or another real auth provider.
- API calls or persistence.
- Password reset, social OAuth, or account-deletion flows.
- New app-home or booking routes.

## Steps

### 1. Add auth form primitives

Create reusable auth fields and code components under `src/components/auth/`:

- Icon-leading labeled TextInput row for name, email, and password.
- Focused, error, and password-visible states.
- A 6-cell verification code input with numeric keyboard and single-character movement.
- A common auth header with back button and wordmark.

### 2. Build sign-up

Replace [src/app/sign-up.tsx](/D:/r/src/app/sign-up.tsx) and [src/components/auth/auth-entry.tsx](/D:/r/src/components/auth/auth-entry.tsx) with the attached signup composition:

- Full-name, email, and password fields.
- Password is hidden by default.
- Social buttons below the divider.
- Sign-up action navigates to `/verify` with the entered email.
- Already-have-account footer navigates to `/sign-in`.

### 3. Build verification

Add [src/app/verify.tsx](/D:/r/src/app/verify.tsx).

- Read `email` from route params.
- Use one 6-cell code control.
- Any 6 digits are mocked valid.
- Resend updates the UI with a temporary code resent state.
- Successful verification renders a success card/state on the verification screen.

### 4. Build sign-in

Update [src/app/sign-in.tsx](/D:/r/src/app/sign-in.tsx) and auth UI to provide email/password sign-in with social alternatives.

- Submit validates email/password.
- Successful sign-in renders a success state on the sign-in screen.
- Google and Apple show success only as mock interactions.
- Footer navigates to `/sign-up`.

### 5. Responsive and accessibility pass

- Keep actions reachable in a keyboard-aware ScrollView.
- Use safe-area insets and dynamic text.
- Keep minimum 44 px hit areas.
- Connect focus, password visibility, submit, and back actions.
- Prevent fake success for invalid values.

## Verification

- Run `npx tsc --noEmit`.
- Run `npx expo lint`.
- Run `npx expo-doctor`.
- Start Expo and test `/sign-up`, `/verify`, and `/sign-in`.
- Verify:
  - invalid sign-up fields show errors
  - valid sign-up opens verification with the email
  - verification requires 6 digits
  - resend feedback appears
  - verified state appears after 6 digits
  - sign-in validation prevents mocked success
  - Google/Apple mock success feedback appears
  - back and footer navigation works
- Compare signup against the attached image for hierarchy, spacing, field height, divider, social rows, and bottom footer.

## AGENTS.md updates

- Authentication is fully mocked until a real provider is configured.
- Verification is a local 6-digit interaction.
- Successful auth stays on an in-screen success state because no app home route exists.

## Result

The signup screen matches the attached account screen and routes valid submissions to verification. The verification and sign-in screens share the same header, field, button, and success primitives, with local-only validation and mock success states.
