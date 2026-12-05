# Better Bite Orlando | Mobile

Native mobile companion to the Better Bite Orlando web application, developed for Valencia College's CEN 4910C Software Development Capstone.

**Branch:** `feature/mobile-react-native`  
**Development status (December 4, 2026):** Core Android workflows tested in Expo Go; branded internal APK build submitted to EAS and queued. APK installation and full deployed API verification are pending.

## Features

- Illustrated Home with personalized greeting, saved ZIP and branded startup transition.

- Grocery stores, farmers' markets, food pantries and healthy restaurants with ZIP/radius filters, maps and directions.
- Recipe search, dietary filters, nutrition, instructions and adjustable servings.
- Account-backed favorites, profile and preferences, registration, login and password recovery.
- Native educational resources, FAQ, contact form and legal pages.

## Android screenshots

Captured on December 4, 2026 in Expo Go using a development account and sample Orlando ZIP code. The Android status bar has been cropped from all screenshots. The local preview APK disables embedded maps until a restricted Android Maps SDK key is configured.

Personalized home | Grocery search filters | Grocery results and interactive map
--- | --- | ---
<img src="assets/resource-pages/mobile-guide/home.jpg" width="230" alt="Personalized home"> | <img src="assets/resource-pages/mobile-guide/grocery-filters.jpg" width="230" alt="Grocery search filters"> | <img src="assets/resource-pages/mobile-guide/grocery-map.jpg" width="230" alt="Grocery results and interactive map">

Restaurant search filters | Restaurant results | Recipe results and nutrition summary
--- | --- | ---
<img src="assets/resource-pages/mobile-guide/restaurant-filters.jpg" width="230" alt="Restaurant search filters"> | <img src="assets/resource-pages/mobile-guide/restaurant-results.jpg" width="230" alt="Restaurant results"> | <img src="assets/resource-pages/mobile-guide/recipe-results.jpg" width="230" alt="Recipe results and nutrition summary">

Recipe details and adjustable servings | Nutrition per serving | Saved favorites
--- | --- | ---
<img src="assets/resource-pages/mobile-guide/recipe-details.jpg" width="230" alt="Recipe details and adjustable servings"> | <img src="assets/resource-pages/mobile-guide/recipe-nutrition.jpg" width="230" alt="Nutrition per serving"> | <img src="assets/resource-pages/mobile-guide/favorites.jpg" width="230" alt="Saved favorites">

Dietary preferences | Notification preference controls | Resources overview
--- | --- | ---
<img src="assets/resource-pages/mobile-guide/profile-preferences.jpg" width="230" alt="Dietary preferences"> | <img src="assets/resource-pages/mobile-guide/notification-preferences.jpg" width="230" alt="Notification preference controls"> | <img src="assets/resource-pages/mobile-guide/resources.jpg" width="230" alt="Resources overview">

Additional screenshots are in `assets/resource-pages/mobile-guide/`. The `security-preview.jpg` capture explicitly labels password updates as preview-only; verify the actual change-password action and backend integration before advertising it as available. Notification preference controls do not establish that notification delivery is implemented.

## Local setup (Windows CMD)

Install Git, Node.js compatible with both package manifests, MySQL, Android platform-tools and a compatible Expo Go. Obtain approved backend environment values and database schema from the team. See the shared web developer documentation for database setup; do not overwrite a populated database.

**Terminal 1**

```cmd
git clone https://github.com/FatimaHarrison/Better-Bite-Orlando.git
cd Better-Bite-Orlando
git switch feature/mobile-react-native
cd backend
npm ci
npx prisma generate
npm run dev
```

Configure the backend `.env` and database before starting. The server defaults to port 3001.

**Terminal 2**, from repository root: create `mobile/.env.local` with:

```dotenv
EXPO_PUBLIC_API_URL=http://127.0.0.1:3001
EXPO_PUBLIC_RECIPES_API_URL=https://api-dev.betterbiteorlando.com
```

The second URL is optional and is for public recipe requests only. If omitted, recipe requests use the primary API. Never put secrets in `EXPO_PUBLIC_*` variables.

```cmd
cd mobile
npm ci
npx expo start --tunnel
```

**Terminal 3**, with USB debugging enabled and ADB on PATH:

```cmd
adb devices
adb reverse tcp:3001 tcp:3001
adb reverse --list
```

Open the Expo QR code on the Android phone. ADB reverse is required for the local API configuration above; the Expo tunnel alone does not forward API traffic. Restart Expo when environment values change.

## Source layout

| Path | Responsibility |
|---|---|
| `src/app/` | Expo Router tabs, screens and navigation |
| `src/screens/` | Restaurant and recipe discovery |
| `src/components/` | Maps, details, icons and feedback |
| `src/services/` | Typed HTTP clients and secure JWT storage |
| `src/context/` | Authentication state |
| `src/constants/` | Resource content and preferences |
| `src/styles/`, `src/theme/` | Shared and feature styling |
| `assets/` | Branding and resource imagery |

## Android internal preview APK

The internal `preview-local` profile uses `eas.json` and `app.config.js` with `expo-build-properties`. Its Android package is `com.betterbiteorlando.mobile`, and the URL scheme is `betterbiteorlando`. The configuration enables local HTTP traffic for this preview only. Embedded maps are disabled via `EXPO_PUBLIC_ENABLE_NATIVE_MAPS=false`; list results and external directions remain available.

From `mobile/`, using the authorized Expo account:

```cmd
npx tsc --noEmit
npx eas-cli@latest whoami
set "BBO_LOCAL_PREVIEW=true"
npx eas-cli@latest build --platform android --profile preview-local
```

Check that `eas.json`, `app.config.js`, the package lockfile and the conditional map code are committed before reproducing the build. Review the upload archive and ignore rules to exclude credentials, local env files and temporary installer folders.

When the build succeeds, download the APK to Android and install it, or use `adb install -r "<path-to-apk>"`. Start the local backend and run `adb reverse tcp:3001 tcp:3001` with USB debugging enabled. The installed APK does not need Expo Go or Metro, but the backend and local database must remain reachable. Recipe requests also require internet access.

The first build was queued on December 4 under commit `5a36a37` with local build configuration changes. Native launcher icon, splash and APK runtime behavior still need verification.

## Verification and release

Run `npx tsc --noEmit` inside `mobile/`. Test guest and authenticated sessions, all three discovery flows, favorites, profile/preferences, password recovery, maps and resources on Android. Use synthetic accounts. Native password recovery currently accepts a pasted email reset link; automatic deep linking is pending.

On December 4, the deployed development API returned `401` for an unauthenticated `GET /auth/profile` (expected), and `403` for `POST /auth/login` without an Origin header ("Request origin is not allowed"). The mobile branch supports Bearer tokens and website cookies; the reviewed main branch uses cookie authentication. Coordinate a secure mobile-compatible origin/CSRF policy and Bearer support with the backend maintainer before switching the main API to HTTPS. Do not spoof a browser Origin.

Before public release, verify authentication, database compatibility and favorites; configure a restricted Maps SDK for Android key; remove the preview HTTP exception; rebuild and test without USB. iOS and Expo Web maps are not verified. Do not commit credentials, local environment files, signing keys, node_modules, .expo or temporary build/install outputs.

See the Mobile Developer Documentation for the endpoint summary and handoff checklist. The Home redesign and in-app branded splash were confirmed by the developer; final regression is still pending.
