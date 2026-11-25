# 01 · NativeWind v5 setup

Status: done

## Goal

Configure this Expo project to use NativeWind v5 RC0 with Tailwind CSS v4, then verify that React Native components render utility classes through `className`.

## Decisions

- Follow the NativeWind v5 RC0 installation documented by NativeWind.
- Pin `nativewind@5.0.0-rc.0` and `react-native-css@3.1.0-rc.0` together.
- Pin Tailwind CSS, PostCSS, and Lightning CSS to the documented versions.
- Use Expo-compatible package resolution for native dependencies rather than upgrading the Expo SDK.
- Keep the existing Expo Router layout and import `global.css` once from `src/app/_layout.tsx`.
- Use the existing `.gitignore` changes and dirty screen files as constraints; do not revert or overwrite unrelated work.
- Add one small `className` verification to the existing index screen, replacing only its `StyleSheet` container implementation.

## Out of scope

- Migrating every existing screen or component to Tailwind classes.
- Adding a theme system, custom design tokens, or dark-mode behavior beyond the existing `automatic` app setting.
- Migrating from NativeWind v4.
- Upgrading Expo SDK or React Native versions.
- Editing native `ios/` or `android/` projects.

## Steps

### 1. Install the RC and Tailwind toolchain

Using the Expo package workflow, install the exact NativeWind engine pair `nativewind@5.0.0-rc.0` and `react-native-css@3.1.0-rc.0`. Install the exact Tailwind/PostCSS dependencies `tailwindcss@4.1.12`, `@tailwindcss/postcss@4.1.12`, `postcss`, and `lightningcss@1.30.1` as development dependencies. Use `expo install` compatibility handling for `react-native-reanimated`, `react-native-worklets`, `react-native-safe-area-context`, and `expo-system-ui` when appropriate. Do not resolve dependency failures by changing the Expo SDK or React Native versions.

### 2. Add the PostCSS and global Tailwind stylesheet

Create `postcss.config.mjs` with `@tailwindcss/postcss` as the configured plugin. Create `src/global.css` using the documented Tailwind v4 imports:

- `tailwindcss/theme.css` in the `theme` layer
- `tailwindcss/preflight.css` in the `base` layer
- `tailwindcss/utilities.css` unlayered
- `nativewind/theme`

### 3. Wrap Metro configuration

Create or edit `metro.config.js` from the existing Expo default config and wrap it with `withNativewind`. Preserve unrelated Metro settings if a configuration already exists.

### 4. Import CSS and add types

Import `../global.css` once from `src/app/_layout.tsx`, where `src/app/_layout.tsx` is the top-level Expo Router layout. Create `nativewind-env.d.ts` with the `react-native-css/types` triple-slash reference and ensure `tsconfig.json` includes declarations.

### 5. Pin Lightning CSS and verify the current screen

Add a package override for `lightningcss@1.30.1` and replace the index screen's `StyleSheet` container with NativeWind utility classes. The verification should show a centered full-screen white view and bold blue text. Preserve the existing screen copy unless a utility-only smoke test is clearer.

## Verification

- Run the smallest focused install/type/lint/build checks available.
- Run `npx tsc --noEmit`.
- Run `npx expo lint`.
- Start Expo with a cleared cache and confirm Metro resolves `global.css`, `nativewind/theme`, and `nativewind/metro`.
- Open the Expo web target or simulator and confirm the index screen renders centered utility styles.
- Verify NativeWind class names are accepted by TypeScript from `nativewind-env.d.ts`.
- Run `git --no-pager diff --stat` and inspect only the files changed for this setup.

## AGENTS.md updates

NativeWind v5 RC0 remains a pre-release styling setup. Lasting setup decisions should be reflected in `AGENTS.md` after implementation:

- Pin `nativewind@5.0.0-rc.0` with `react-native-css@3.1.0-rc.0`.
- Pin Tailwind CSS/PostCSS dependencies to the RC-compatible versions.
- Import global CSS from the root Expo Router layout.

## Result

NativeWind v5 RC0, Tailwind CSS v4, PostCSS, Lightning CSS, Metro integration, TypeScript declarations, and an index-screen utility-class smoke test are configured.
