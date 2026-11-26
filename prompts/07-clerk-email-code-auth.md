# 07 · Clerk email-code authentication

Status: done

## Goal

Replace the mocked auth interactions with Clerk while preserving Roam's custom screens. Guests can sign up with an email verification code, sign in with an email code or Google, keep a session across restarts, access a protected account screen, and sign out.

## Decisions

- Use the Clerk development application `roam` (`app_3Md8jLLp1F8oy9P3n5PhImsIgNg`), selected by the user.
- Use the existing Clerk configuration: email-code sign-in and verification are enabled; password is required at sign-up. Keep the password field for sign-up, but use email codes for sign-in.
- Google is already enabled in the selected Clerk development instance. Wire the existing Google button to Clerk SSO using the supported Expo SDK 58 / `@clerk/expo` 4.17.7 API; keep Apple out of scope.
- Keep the public onboarding screen. After authentication, route to a new protected `/account` screen that shows the Clerk user and provides sign out.
- Keep the existing visual system and auth layout. Remove the mock Apple and password-reset success actions rather than presenting nonfunctional auth methods.
- Preserve the existing `ClerkProvider` and token-cache setup. Do not read `.env.local`; require `EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY` to be present for runtime verification.
- The selected instance has Native API enabled. Do not change Clerk Dashboard settings without previewing the exact change and getting user approval.
- The user chose Clerk first/last-name fields. A Clerk MCP dry run previewed enabling both optional fields without other configuration changes; the change was applied after plan approval.
- Verify APIs against the installed `@clerk/expo` 4.17.7 types and Expo SDK 58, not older Clerk snippets.

## Out of scope

- Apple OAuth, password-based sign-in, MFA, production Clerk setup, or backend authorization.
- Changes to the onboarding design or unrelated account/profile editing.

## Steps

### 1. Complete Clerk persistence and SSO setup

Use the Expo-compatible installer for missing `expo-secure-store` and Google browser-SSO dependencies. Add the Clerk and SecureStore config plugins if required by the installed SDK. Keep the existing publishable-key variable and provider; add only its variable name to `.env.example` if that file exists or is needed. Apply the previewed optional first/last-name configuration to the selected development instance.

### 2. Wire custom email-code auth

Update the existing sign-up, sign-in, and verification screens to use the installed method-based Clerk hooks. Preserve field validation and code-entry UI, show Clerk API errors, disable actions while requests are in flight, resend codes through Clerk, and finalize complete sessions. Retain the sign-up password because the selected Clerk instance requires it; map the name fields to Clerk's first/last-name attributes. Include Clerk's captcha mount point on the sign-up screen. Wire Google to Clerk SSO and remove fake success states and nonfunctional Apple/password-reset buttons.

### 3. Guard auth and account routes

Keep `/` as onboarding for signed-out users; route signed-in users to `/account`. Redirect signed-in users away from sign-in/sign-up. Add a protected `/account` screen that displays the current Clerk user and signs out through Clerk. Keep `/auth` redirect compatibility.

### 4. Update project memory and verify

Replace the mocked-auth rules in the project memory with the Clerk email-code, persistent-session, route-protection, and sign-out decisions. Run lint and type checking; verify the auth flows and cold-start persistence when a configured key and test account are available.

## Verification

- Confirm TypeScript and Expo lint pass.
- Confirm the sign-up form creates a Clerk account, starts email-code verification, and only activates a session after a valid code.
- Confirm sign-in sends and verifies an email code, and Clerk errors are visible.
- Confirm Google SSO completes and a cancelled attempt returns to the custom screen without a false error.
- Confirm signed-out users cannot open `/account`, signed-in users are routed there from auth/onboarding, and sign out returns to onboarding.
- Confirm the token cache restores a session after an app restart. Report this as requiring a real device/account if it cannot be exercised in this environment.

## AGENTS.md updates

- Replace the mock-auth rules with Clerk as the source of truth; email-code sign-in, verified sign-up, token-cache persistence, protected account route, and Clerk sign-out.
- Google SSO is integrated; other social providers remain out of scope.

## Result

Replaced mock auth with Clerk email-code sign-up/sign-in, Google SSO, a protected account screen, session persistence, and sign out. Added SDK-compatible Expo dependencies and configuration, and enabled optional Clerk first/last-name fields in the selected development instance. Type checking, lint, Expo Doctor, and web bundling passed; live email/Google round trips and restart persistence still need a real account/device.
