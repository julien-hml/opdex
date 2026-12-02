# OPdex mobile

The iOS / Android app: [Expo](https://expo.dev) (SDK 58, Expo Router) with
[React Native Reusables](https://reactnativereusables.com) components on
NativeWind (Tailwind v3). It calls the same `/api` as the website through the
typed Hono client of `@opdex/api/client`.

First version:

- **Sets**: every set by kind, with your completion when signed in
- **Cards**: search the whole catalog by name or number
- **Card**: image, prices, prints, text, and copies / wanted for your collection
- **Collection**: owned, duplicates and wanted cards, with totals
- **Profile**: Discord sign-in, card language (EN / JP / FR) and theme

## Run it

```bash
pnpm dev:mobile        # Metro, then scan the QR code with Expo Go
```

The app talks to production (`https://opdex.zweird.workers.dev`) by default.
To use your local Worker, point it at an address the phone can reach:

```bash
EXPO_PUBLIC_API_URL=http://192.168.1.10:3000 pnpm dev:mobile
```

## Install it on an iPhone (SideStore)

To keep the app on your own iPhone without an Apple Developer account, build
an `.ipa` on a Mac (Xcode and CocoaPods installed) and sideload it with
[SideStore](https://docs.sidestore.io):

```bash
pnpm ipa:mobile        # apps/mobile/build/OPdex.ipa, against production
```

The build is Release (the JS bundle is inside, no Metro needed) and unsigned:
SideStore signs it with your Apple ID when it installs it, and refreshes that
signature on the phone every 7 days. Send the file to the iPhone (AirDrop,
Files), then in SideStore: **My Apps → +**. Run the script again and reinstall
for each new version. The `opdex://` scheme is in the build, so Discord
sign-in comes back to the app.

## Sign in

Discord sign-in runs in the system browser through
[`@better-auth/expo`](https://better-auth.com/docs/integrations/expo): the API
redirects back to the app deep link (`opdex://`, trusted by
`packages/api/src/auth`) and the session cookie is kept in SecureStore, then
sent as a `Cookie` header with every API call.

- In a development build or a store build the `opdex://` scheme just works.
- In Expo Go the app comes back on `exp://…`. The Better Auth Expo plugin
  trusts it when the API runs with `NODE_ENV=development`. Production refuses
  it (the app says so under the button) until it is added to the Worker's
  `TRUSTED_ORIGINS` secret, next to the preview origins: a pattern such as
  `exp://192.168.*.*:*` covers the home network, whatever the PC's address.
  Any `exp://` address it matches can receive a session, so keep it narrow.

## Components

UI primitives live in `components/ui` and come from the React Native
Reusables CLI (do not edit them by hand):

```bash
cd apps/mobile
npx @react-native-reusables/cli@latest add <component>
```

The palette in `global.css` (and `lib/theme.ts` for navigation) is the web
app's, converted to hsl.

## Checks

`pnpm typecheck`, `pnpm lint` and `pnpm test:unit` cover the app like the
other workspaces. `npx expo-doctor` checks the dependencies against the SDK
(TypeScript stays on the repo version).
