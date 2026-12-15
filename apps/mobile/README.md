# PI Mobile

Android companion for an online PI Desktop. The desktop owns history, execution,
approvals, model settings and image generation. MirrorCoding authenticates and
pairs devices and relays their connections; it does not execute agents.

## Phone UI acceptance

From this package run `node test/phone-flow.mjs` with Playwright and Chromium.
Set `PI_TEST_PLAYWRIGHT` to the installed module path if it is outside the package.
Set `PI_TEST_BROWSER=webkit` to use WebKit.

The local Vite test entry renders the real screens with sample desktop data.
It checks filtering, review and reply, model changes, reading position,
Activity width and sheet dismissal. Screenshots go to `.artifacts/phone/`.
The test entry is separate from the application build.

## Development

Requires the repository's Node version, pnpm, JDK 21 and Android SDK 36.

```sh
pnpm install
pnpm -r --filter ./packages/* build
pnpm --filter @pi-desktop/mobile dev
pnpm --filter @pi-desktop/mobile build
pnpm --filter @pi-desktop/mobile android:sync
cd apps/mobile/android
./gradlew assembleDebug
```

On Windows use `gradlew.bat`. Set `JAVA_HOME` to JDK 21 and `ANDROID_HOME` to
the installed Android SDK. The APK is written to
`android/app/build/outputs/apk/debug/app-debug.apk`. Production packages use
`https://console.mirrorcoding.xyz`; credentials are held by the native secure
storage plugin. Android backup is disabled. Do not place signing keys in Git.

The production service must implement the contract in
[`mirrorcoding-mobile-sync-requirements.md`](../../docs/mirrorcoding-mobile-sync-requirements.md).
Until that service is deployed the production APK cannot complete login and
pairing against MirrorCoding. No desktop provider tokens enter the phone.

## Architecture

- `src/services/account.ts`: native account login/challenge, token refresh,
  device registry, pairing and grants.
- `src/services/relay.ts`: browser RACP client and short-lived relay tickets.
- `src/services/attachments.ts`: native picker, chunk transfers and Android share.
- `src/state/controller.ts`: account, grants, computers and navigation facade.
- `src/state/conversation.ts`: the open conversation: attach, live events,
  history paging, sends and actions. Uncertain mutations are not automatically
  replayed; only changed messages are written back to the cache.
- `src/state/attention.ts`, `notification-runtime.ts`, `keep-alive.ts`: the
  attention inbox, notification presentation and the background keep-alive policy.
- `src/app`: shell, tab bar, routing and screen transitions.
- `src/screens`: Login, Sessions, Activity, Me (settings) and Conversation.
- `src/features`: transcript, composer, approvals and questions, session
  configuration, pairing, notifications and updates.
- `src/ui`: sheets, rows, switches, segmented controls, toasts and screens.
- `src/styles`: mobile tokens over the desktop's canonical colors, motion and
  per-area layout; `src/styles.css` aggregates them.
- `android`: Capacitor application, SDK 24 minimum / SDK 36 target, with the
  `MobileNotifications` plugin and `RelayKeepAliveService`.

Computer/project/session indexes and loaded history render from account-scoped
IndexedDB before networking. Older pages and attachment bytes are fetched only
when absent locally. Loaded messages have no 500-row cap; expanded content and
downloaded attachments remain readable offline. A Rust-owned revision reconciles
updates and deletions across desktop restarts without fetching the full history.
Only the open conversation subscribes to live content; other computers keep
light directory subscriptions. Offline operation is reading only.
Drafts survive navigation and network disconnects within the running app.
Stopping sync does not stop desktop tasks. The app supports English and Chinese,
light/dark/system appearance, system file picking and native save/share.
Normal app restarts preserve the signed-in device and its pairings. Explicit
sign-out clears the local account/device credentials; the next password login
registers a new device and requires pairing again. Existing grants can be
revoked from the desktop's mobile-sync manager.

Account pairing discovers all computers that explicitly enable account sharing;
existing project/session grants are not widened. The MC increment is specified in
[`mirrorcoding-mobile-account-sync-requirements.md`](../../docs/mirrorcoding-mobile-account-sync-requirements.md).
Confirmed revocation clears only caches no longer covered by another grant.
Explicit sign-out clears the account cache; disconnected phones learn revocation
on their next connection.

Offline computers keep their directory and cached conversations; the app waits
for online discovery before requesting another relay ticket. When MC closes a
connection after removing an account grant, the phone refreshes grants/devices
and reconnects with any remaining project/session authorization. Pairing errors
remain visible beside the entered code and do not discard other pairings.

The desktop pushes `mobile.sessionActivity` for shared sessions: refreshed rows
plus approval, question, completion, failure and resolution notices. The phone
shows them as an in-app toast when visible, in the Activity inbox and as Android
notifications when backgrounded. A foreground service keeps the relay connected
in the background: Smart (default) follows running work plus a two-minute grace,
Always stays connected, and Off never does. Notification permission is requested
from Me or Activity, never at launch. Vendor ROMs that freeze background apps
(ColorOS, OriginOS, HyperOS, EMUI/MagicOS) hold notifications until the app is
opened again. The app detects such late deliveries, names the vendor's
background switch, and can ask Android for the battery exemption
(`REQUEST_IGNORE_BATTERY_OPTIMIZATIONS`, distributed outside Google Play). See [the ADR](../../docs/adr/mobile-attention-push.md).

For Android cloud delivery, register `xyz.mirrorcoding.pi.mobile` in Firebase
and place its untracked `google-services.json` under `android/app/` before
building. Use the matching MC project and enable Firebase Cloud Messaging
API v1. Never bundle service credentials. QA application ID overrides omit
the production configuration. Verify on a Play-enabled device: sign in,
allow notifications, open a shared session, background the app with the relay
off, trigger a desktop approval, tap the single notification and return to
the session. Repeat with the relay on and check that it only alerts once.
Disable notifications and sign out to verify suppression.

Conversation controls update only the current shared session. The phone can
choose Agent, Plan, Goal or Image and select any currently usable desktop chat
or image model. MirrorCoding selection is model then group; reasoning and image
parameters follow capabilities returned by desktop. Chat and image choices are
remembered separately. A model/reasoning change saved during a running chat
applies to the next turn; mode changes wait until work and approvals are idle.

## In-app updates

Android checks `AR307/Mirrorcoding-APP`'s `mobile-update.json` once per day on
startup or foreground, or immediately from Me. A newer compatible APK can
be downloaded with Android DownloadManager, cancelled and retried, then handed
to the system installer through the app's FileProvider. The first APK that
contains this updater must still be installed manually; later releases can be
installed from Me. Generate the release manifest with
`pnpm --filter @pi-desktop/mobile update:manifest <output-file> [notes-file]`.
Upload the resulting `mobile-update.json` and its named APK together to a formal
release in `AR307/Mirrorcoding-APP`. The Android package version comes from this
package's version; increment `versionCode` in `android/app/build.gradle` for every
published APK and use the existing signing identity for covering upgrades.
The app never installs silently and GitHub or download failures do not block
normal account and transcript use.

For controlled native acceptance, run
`node apps/mobile/test/android-update-e2e.mjs` with `JAVA_HOME`,
`ANDROID_HOME` and `PI_ANDROID_SERIAL` set. The script first builds
acceptance web assets pointed at a local manifest
(`http://127.0.0.1:38479/mobile-update.json`). It then builds three debug
APKs for the isolated `PI_ANDROID_UPDATE_APP_ID` (default
`xyz.mirrorcoding.pi.mobile.updateqa`) with consecutive version codes
starting at `PI_ANDROID_UPDATE_VERSION_CODE` (default 100), and reinstalls
that package fresh. `PI_ANDROID_SKIP_BUILD=1` reuses the APKs in
`PI_ANDROID_UPDATE_OUTPUT` (default `.artifacts/mobile-update-qa`).

The run covers:
- an update offered before sign-in;
- download progress, cancel, retry and restart;
- a newer release published while the previous APK waits;
- installer cancellation and the covering upgrade;
- the next release after an installed update.

In both release cases the app must offer a new download, never the old APK.
The harness serves the manifest and APKs only on localhost through
`adb reverse`; it makes no production or GitHub call. The acceptance-only storage
fixture uses the real native secure store and cache services to verify credentials,
pairing, directory and history survive installer cancellation and covering upgrade.

## Controlled acceptance environment

Use `vite --mode acceptance` with `VITE_MC_ORIGIN` set to the controlled local MC
fixture. An acceptance web harness injects
`window.__PI_MOBILE_TEST__.credentialStore` with async `read`, `write`, `clear`
methods before loading the app, and may set `notifications` to a recorder that
replaces the native notification bridge. These hooks are inactive in production
builds.
The native acceptance APK still uses the real Android secure storage plugin.
Debug Android builds permit HTTP only for localhost and the emulator host alias;
release builds require HTTPS. Never use browser Web Storage for account tokens.

The root acceptance harness exercises real UI flows against the desktop and a
controlled relay. `pnpm --filter @pi-desktop/mobile test` additionally checks
account/refresh behavior and transcript handling at their public boundaries.
Regenerate launcher/splash assets from the PI desktop icon with
`python apps/mobile/scripts/generate-icons.py` (Pillow required).
