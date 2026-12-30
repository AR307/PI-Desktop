## PI-Desktop 0.26.0-beta.1.mc.1

- Merge vastsa/PI-Desktop at ba146ffe2 into the MirrorCoding desktop fork.
  Target Windows x64 and macOS arm64/x64 on the reviewed release channel.
- Keep MirrorCoding model groups, Fast/Ultra, manual check-in, offline
  dictation, screenshots, side chats and phone sync on the new composer,
  subagent scheduler and RACP client. Retain partial reports on resume.
- Share queue metadata decoding and isolate the delegation model fixture.
  Run hidden Windows transcript tests with offscreen frames and focus.
- Seed completed onboarding only for isolated Expert and demo profiles.
  Exercise all three composer modes, the visible phone authorization button
  and distinct comparison frames. Use native paths in the clone fixture.
- Measure plugin slot history against the source directories present at
  the PR base, including revisions before the desktop shared folder.
- Use the upstream Host schema through v46 and build macOS with Rust 1.93.

## MirrorCoding desktop release channel

- Exclude MirrorCoding tags from automatic republishing so the reviewed
  release keeps its selected channel, notes and packaged installers.

## Desktop manual check-in and offline dictation

- Release 0.25.0-beta.3.mc.4 targets Windows x64 and macOS arm64/x64; no Android package is included.
- Keep the composer-slot test baseline aligned with the always-visible offline dictation control.

- Sidebar, Account settings and the composer share one MirrorCoding benefits
  subscription. Only a user action requests check-in.
- The local chat microphone and Voice settings use the same model picker.
  Main owns the microphone lease and model cache; voice-runtime downloads
  GGUF weights and transcribes 16 kHz audio locally. Only the originating
  draft receives the result. Live Voice remains a separate call path.

## 2026-12-15 - Desktop and Android 0.25.0-beta.3.mc.3

- Pair Windows and macOS with Android versionCode 11 for session-scoped
  approvals, persistent permission selection and background publication.
- Android uses explicit Send and the new phone layout. FCM delivery
  requires the matching gateway registration and delivery worker.

## 2026-12-15 - Mobile permission and messaging controls

- Paired owners can grant a tool for the session. The mobile peer writes
  the selected permission through the desktop host without changing models.
  Enter adds a line; Send is explicit.
- Reused the desktop background publisher from 1b78270ac. Android registers
  with MC after consent, deduplicates live and FCM notifications, and opens
  the shared conversation on tap. See apps/mobile/README.md for setup.

## 2026-12-15 - Pi Mobile conversation handoff

- Android now uses the same proof-sheet layout as the MirrorCoding PWA.
  Session rows distinguish requests from ongoing work; the reply field keeps
  its draft while the review area folds. Reading position follows the live
  tail only when the reader is already there.
- UI lives in `apps/mobile/src/{screens,features,styles}`. The native bridge,
  account state, notification delivery and desktop protocol remain unchanged.
  See `apps/mobile/test/phone-flow.mjs` for the local interaction path.

## 2026-12-13 - Desktop 0.25.0-beta.3.mc.2

- Prepare Windows x64 and macOS arm64/x64 builds with MCP setup and
  conversation refresh, group-managed model capabilities, native search
  and group-aware Fast settings.
- Check the full editable thinking ladder and the group-managed read-only
  subset in the Electron model settings flow.

## 2026-12-13 - MCP setup and chat refresh

- Add MCP lets users select Global or Project before saving. All defaults
  to Global for manual creation.
- Keep the browser link and cancellation available during login. Confirm
  discovery against the saved owner before reporting success.
- Refresh open command menus when MCP changes and retire stale reads.
  Verify a previously active chat can use the new tools on its next turn.

## 2026-12-13 - Group-managed MirrorCoding chat capabilities

- Use the published output cap, thinking levels, image/PDF input and native
  search per group. Keep context and AI scheduling on the account binding.
- Render managed values in the existing model picker and use the active
  group's projection at launch, including after a catalog refresh.

## 2026-12-13 - Gemini native search and checkbox visibility

- Enable Gemini Developer API search per model, preserving function tools,
  grounded links and same-model follow-ups. Update the pi-ai patch and lock.
- Use the existing theme background for the checkbox mark. Verify Claude
  and Gemini selection in the Electron model settings panel.

## 2026-12-13 - MirrorCoding model search and Fast

- Resolve native web search and Fast from each model's selected group in
  Advanced settings. Save the displayed group for unassigned models.
- Route an allowed `/fast` command to the same per-session request as the
  MirrorCoding picker. Saving model settings never enables a session tier.
- Cover live group switches, save and reopen in isolated Electron, plus
  draft and active-session commands and removal of a Fast grant.

## 2026-12-10 - Model group selection and compact observations

- Reopen MirrorCoding at the selected model's groups; keep reasoning, Ultra,
  Fast and Claude cache controls with that selection. Back opens the deduplicated
  model list. Reselecting the current draft preserves its manual reasoning.
- Add Main-owned read-only group detection IPC over the existing account
  transport. Group cards show cache, speed and first-token metrics above 60
  thin 12px availability bars, without a success-rate label.
- Refresh while the picker is visible; discard failed and previous-account
  observations. Preserve catalog, session, billing and credential ownership.
- Validation: 49 targeted desktop checks and isolated Electron user-path/
  visual checks pass, including Fast/Ultra, group changes, same-group overrides,
  failed/recovered reads, Chinese/English and light/dark at 900/480px.
  Shared/i18n compilation, desktop typecheck, 31 i18n checks, scoped lint,
  style tokens and documentation checks pass. The fixture reuses installed
  dependencies and its isolated profile.
- The companion server branch adds the authenticated read-only endpoint.
  This is local source delivery; deployment and live-account validation remain.

## 2026-11-21 - Message context menu and composer screenshots

- Keep selected text and the regular context menu while dismissing floating
  quote actions on right-click; a new selection restores those actions.
- Add the composer camera action and isolated region-selection windows. Main
  owns native screen capture; a narrow preload connects the selector renderer;
  accepted PNGs reuse the existing session-scratch and attachment draft pipeline.
- Preserve drafts, references and main/side session ownership. Cancellation does
  not create an attachment or send; no database or runtime protocol is changed.
- Bind picker/capture completion to the calling composer instead of the global
  main-session selection, so a side attachment appears immediately in that side.
- Add real Electron user-path coverage for context-menu selection, cancellation,
  cropping, explicit send and side-chat ownership; keep new tooltip copy marked
  for review in docs/composer-screenshot-copy-review.md.
- Validation: 42 targeted desktop tests and 40 i18n tests pass; desktop
  typecheck, Electron build, scoped lint, style tokens and documentation checks
  pass. Native Windows acceptance covers Home, main/side drafts, cancellation,
  crop dimensions/pixels, explicit vision input, narrow layout and owner reload.
  Candidate/base revisions and native evidence are recorded locally under
  .artifacts/evidence; macOS/Linux and secondary-monitor crops are not validated.
- Native acceptance explicitly shows its own Windows fixture and requires its
  colored marker in the captured pixels; CDP-only interaction with a hidden
  window must not count as screen-capture acceptance.
- Reassert fixture visibility immediately before each capture. Permit Vite's
  inline refresh preamble only in development; packaged selector scripts retain
  their self-only CSP. Cover both HTML policies with the real Vite transform.
- Keep the isolated Windows capture fixture above desktop wallpaper windows
  during native acceptance; this test-only ordering never changes app defaults.
- Existing composer-paste acceptance still fails its preview-cancel focus probe
  on both this candidate and the unchanged release worktree. No unrelated
  preview behavior is changed, and no production profile or database is used.

## 2026-11-11 - Synchronize upstream for PI-Desktop 0.21.2

- Integrate upstream 4ad0094e: Pi 1.5.0, custom/staged modes, Computer Use,
  model selection, settings, transcript and plugin improvements.
- Preserve MirrorCoding accounts, Gemini relay bindings, Ultra-to-xhigh,
  Claude cache controls, side chats and mobile synchronization.
- Converge database schemas at 30 without resetting conversation or queue data.
- Keep side-chat discard confirmation when closing multiple work-panel tabs.
- Align model-selection and side-chat user-path tests with the source rail and
  session-owned Fast/Ultra state.
- Remove duplicated reasoning labels that overlapped the model list; retain
  native pointer and keyboard interaction for the slider, including Ultra.
- Rewind the child runtime after a successful unanswered-prompt retraction so
  Smart Stop restores the draft without replaying its discarded text.
- Open Appearance explicitly in the side-chat theme journey while preserving
  Account as the default settings destination.
- Publish Windows packages; keep other platform feeds on their existing release.
- Record release checks and platform limits in docs/releases/0.21.2-validation.md.

## 2026-10-29 - Prepare PI-Desktop 0.21.1

- Release the Gemini MirrorCoding relay-binding fix and the Ultra-to-xhigh
  upstream mapping with subagent spawning preserved.
- Refresh the bundled models.dev catalog to 233 providers and 8,909 models;
  publish synchronized 0.21.1 changelog entries in all shipped locales.
- Validate the native Gemini tool-read and follow-up journey, Ultra Responses
  SSE/subagent behavior, Windows x64 packages, and isolated packaged startup.
  Detailed evidence is recorded in docs/releases/0.21.1-validation.md.

# PI-Desktop MirrorCoding Edition

## 2026-10-25 - Repair Gemini loopback relay binding

- Fix the session-launch provider projection: merge the temporary binding into
  `provider.headers`, rather than spreading HTTP header names onto the provider
  object. Reuse the existing case-insensitive merge and retain custom headers.
- Recognize Google's `x-goog-api-key` as a local binding carrier. Unknown,
  missing and invalidated credentials still fail; no account/group substitution,
  authentication bypass, server change or blind authorization-error retry.
- Reproduce `relay_binding_missing` on the unchanged candidate with the actual
  Google SDK and session-launch resolver. All three regression cases failed
  before the fix and pass afterward, including ordinary/stale-header launches
  and the native Google credential carrier.
- Add isolated native Host/Agent Sidecar acceptance for `gemini-3.8-flash`:
  start an Agent turn, read a real fixture file, receive the tool continuation,
  and follow up with retained context. Only a controlled local endpoint is used.
- Validation: 4 Gemini user-path/process cases, 18 existing relay/catalog cases,
  81 provider/header/Fast runtime tests, and Desktop typecheck pass. User data,
  active Desktop instances and paid services are not test targets. No release
  or production-backend change is included.

## 2026-10-25 - Upstream integration acceptance corrections

- Register the Codex import ADR and spec in the documentation catalogs and add
  the matching Chinese spec/E2E table. Locale checks cover 92 pairs and the
  whole-tree check covers 646 pages without relaxing either documentation gate.

- Complete the real side-chat lifecycle journey using Playwright actionability
  rather than stale screen coordinates after viewport changes. Background-only
  close confirmation, cancellation, queued-work cleanup and restart all pass.
- Keep browser recovery, structured-error and image normalization regressions
  aligned with current imports and behavior; make GenUI fixture paths portable.
- Windows 0.21.0 packaged startup passes with bundled Host protocol 11 and 800
  session records. macOS packaging and final release publication remain pending.
- Show isolated Electron fixture windows without taking focus so animation-frame
  user journeys run on Windows. Deep file search and S3 settings now pass;
  preserve their temporary evidence instead of deleting it. The bounded native
  Host suite passes 1062 tests with one ignored.

- Align terminal live-message projection with upstream empty-assistant
  persistence so Smart Stop restores an unanswered side-chat draft after a
  completed tool turn. Preserve tool results, errors, reasoning and image cards.
- Keep wallet controls within narrow main and side composers; collapse the mode
  label and bound wallet text instead of overlapping adjacent controls.
- Use explicit Codex context-status translation keys and update native browser
  bounds and provider/RPC test fixtures for the upstream contracts.
- Update recovery acceptance to expect no empty tool-only assistant bubbles;
  all eleven completed tool results and no-replay assertions remain required.
- Prevent focus-before-click from auto-opening a closed process disclosure and
  immediately toggling it closed. Keep reading holds for already open content,
  and validate first-click expansion in the real generated-image user path.

## 2026-10-25 - Wallet balance and useful subscription indicator

- Extend the existing main-owned benefits projection with wallet read consent,
  separate raw wallet balance and server-authoritative CNY conversion. No new
  persistence, account credentials, backend code or deployment is introduced.
- Add a compact wallet control before the composer subscription bar, using the
  existing account dialog and external-browser API. Navigation requires explicit
  confirmation; Cancel/Escape do not navigate and failures remain retryable.
- Hide the bar unless an active plan independently has more than CNY 0.50 left
  or is unlimited. Small plans cannot be added together to pass. Missing server
  monetary fields stay unknown; Account settings still expose plans/check-in.
- Update the standalone server handoff with exact field units, consent, null
  handling and check-in refresh semantics. Subscription allowance is never used
  as a substitute for wallet balance, and no exchange rate is guessed.
- Extend service regressions and the real composer/settings browser acceptance
  with monetary thresholds, wallet confirmation, failed-open retry, missing
  fields, check-in balance refresh, themes, keyboard use and logout cleanup.
  Tests use only local fixtures, not real accounts or paid models.
- Validation passed: 15 benefits service tests, 39 i18n tests, shared/i18n builds,
  Desktop typecheck, style-token check, scoped shared-type lint, and Electron
  main/preload/renderer production build. Browser acceptance covers the real
  composer with local HTTP/IPC handlers; dark/light screenshots were reviewed.
  An orphaned popup regression was reproduced and fixed before final acceptance.
  Native Electron transport, packaged installation and live wallet API acceptance
  are not claimed; the existing user preview is not replaced by this task.
## 2026-10-23 - Resume interrupted provider responses automatically

- Refresh the models.dev snapshot and localized 0.21.0 in-app notes before the
  beta.6 cut so the prerelease documents the recovery behavior.
- Remove the post-content retry veto in main/side-chat and delegate runtimes.
  Preserve partial text/thinking rows and completed tool results; resume through
  the existing Agent loop with native replayable context and no unfinished calls.
- Cover request/stream timeouts, disconnects and provider-aborted streams without
  confusing them with user Stop. Extend stream-stall recovery to delegates and
  one-shot completions while preserving existing budgets and permanent errors.
- Validate real adapter/Agent user paths and isolated Electron Responses and
  Completions recovery. The regression baseline failed six partial-response
  scenarios before the fix. Server, active profiles and release publication
  remain outside this change; detailed results belong in the validation record.
- Extend acceptance to automatic-recovery restart/native metadata retention and
  clicking Stop during the real Electron retry wait, with onboarding dismissed
  through its normal control before visual verification.
- Release the suppressed turn lifecycle when Stop cancels a retry wait after
  a partial row has already been retained. Verify caller cancellation behavior
  rather than AbortSignal identity now that the watchdog composes signals.
- Assert the existing `TURN_ABORTED` cancellation contract and an idle composer
  after clicking Stop; cancellation remains distinct from provider error cards.
- Validation passed: 601 tests in 13 runtime suites, runtime TypeScript build,
  configured lint, PR-base check, and all eight isolated Electron journeys.
  See `docs/interrupted-stream-recovery-validation.md` for the tested candidate,
  screenshots, regression evidence, unchanged retry limits, and release scope.
- Repair beta.6 release preflight documentation failures without changing
  runtime behavior: add the missing decision-log rationales, restore ADR/spec
  indexes, and add the Chinese selected-reference spec and updated E2E mirrors.
  The documentation and locale tests pass locally. The beta.7 VitePress build
  exposed two broken relative links in the new Chinese mirror; both are fixed
  and the full docs build now passes. Beta.8 passed build/typecheck/lint and
  docs checks but exposed stale source-contract assertions in the pre-existing
  WorkPanel and subagent tests; update those assertions to cover the current
  side-drawer and side-chat tab expressions. Beta.6 through beta.9 tags remain
  unchanged.
- Repair release-preflight tests against the current product contracts rather
  than changing working application behavior: session-addressed composers,
  retained side-chat/subagent tabs, quoted queue drafts, Host/shared schema
  agreement and the bundled DeepSeek model metadata.
- Reuse the existing fail-on-recycle Electron fixture for Node and Vite Main
  imports, teach the TypeScript test hook to load JSX, and disable unused Vite
  development watchers. Exercise real bridge, approval, queue, session and Live
  Work paths; the combined targeted run passes 205 tests in 28 files.
- The Windows full-suite baseline also exposed POSIX-only shell/SSH/signing
  fixtures and two isolated Electron user-path timeouts. These are not recorded
  as passes. Validate the complete Linux CI candidate on the request branch
  before creating another release tag; no release gate is skipped or weakened.
- Repair the trusted-extensions Electron fixture after CI showed its first-run
  welcome dialog covering Settings navigation. Mark onboarding complete in the
  isolated seed and assert the dialog is closed before opening Settings; the
  real plugin OAuth journey remains covered. The Electron run passes 57/57.

## 2026-10-21 - Keep Agent-generated images visible in replies

- Fix the authorized-account `GenerateImage` result being hidden when a
  completed turn automatically collapses its process. Promote its existing
  image card alongside configured `GenerateImages` galleries in AssistantTurn;
  ToolRow suppresses the duplicate only when its containing turn owns it.
- Reuse the existing image parser, card and actions. No provider, runtime,
  permissions, stored-message format or generation/retry behavior changes.
  Historical results render from the saved tool payload without regeneration.
- Add `test:e2e:agent-image-result`: real isolated Electron, Host and Agent
  execution against local account/model fixtures. The old renderer fails with
  a successfully saved but hidden image; the fixed renderer passes 18 checks
  covering collapse/expand, preview, save, draft-preserving references,
  reload/restart, both image-tool contracts, and light/dark narrow/wide views.
- Validation: 26 targeted transcript tests, desktop typecheck, renderer
  production build, configured Biome lint, style tokens, policy sync and
  PR-base checks passed. Reuse the existing Node/Electron dependencies and
  unchanged Host/runtime builds; no install, paid service or user profile used.
- The older all-in-one `scripts/e2e-image-chat.mjs` driver stopped before image
  generation at its AI-settings hit-target assertion; it is not counted as a
  pass. The new focused native journey separately verifies that driver's
  configured-provider image contract without unrelated settings navigation.
  Full repository suites, packaging and live-provider generation were not run.
- No server changes, push, merge or release. Test profiles and screenshots
  remain in the task worktree's ignored artifact directory for review.

## 2026-10-21 - Main-page Claude cache selector

- Add the shared segmented control beneath the model menu's reasoning slider.
  Five-minute and one-hour choices save immediately to the existing model
  binding; reasoning-off models remain eligible. Drafts and reasoning are
  independent of the cache preference. No new session field or protocol.
- Resolve MirrorCoding selections to their account-owned configuration and
  let Host project settings to group providers. Exclude non-Claude wires,
  image mode and plugin-owned immutable provider rows.
- Keep persistence in a focused component and selection in a pure helper;
  do not enlarge the Composer store or duplicate runtime cache policy.
- Extend isolated Electron coverage to main-page model/cache selection,
  outgoing HTTP markers, settings synchronization, restart, keyboard input,
  MirrorCoding projection and dark/wide plus light/narrow rendering.
- Validation: 25 targeted selection/menu/provider-copy tests, desktop
  typecheck, Electron production build, Biome lint, style-token check and
  agent-policy/PR-base checks passed. The real Electron journey passed using
  a local HTTP endpoint, with unchanged Host/runtime builds reused from the
  cache-duration candidate. Full repository suites and production cache
  hits/billing were not exercised; no paid account or running user app used.
- No server changes, push, merge, release or installer packaging.

## 2026-10-21 - Per-model Claude prompt-cache duration

- Add a native advanced-model dropdown for five-minute and one-hour Claude
  caching on Anthropic Messages, shared by API services and MirrorCoding.
- Store the optional model preference in Host-owned provider JSON and carry
  it through provider copy/import, account refresh and runtime model binding.
- Use the existing Pi adapter for cache markers. Main sessions and delegates
  receive short/long retention; explicit no-cache summarization is unchanged.
- Cover native settings selection, saving, restart and actual request bodies
  with an isolated Electron journey and local HTTP model. No paid API is used.
- No server changes, push, merge, release or installer packaging are included.
- Validation: 122 targeted runtime/shared tests, 37 desktop configuration
  tests and 66 Host provider tests passed. Workspace TypeScript builds,
  desktop typecheck, native Host/Electron builds, Biome lint, Rust format and
  clippy checks passed. Real Electron covered API-provider and MirrorCoding
  settings, keyboard selection, persistence/restart, actual 1h/5m HTTP bodies
  and dark/wide plus light/narrow screenshots. Full repository suites and
  production cache billing/hit behavior were not exercised.

## 2026-10-19 - Desktop package candidates on Windows and macOS

- Package the synchronized 0.21.0-beta.4 desktop without changing Android 0.20.4.
  Use a dedicated package branch; do not update main, tag or publish a release.
- Add an artifact-only GitHub Actions lane for native macOS arm64 and x64.
  Build locked dependencies and the native Host, typecheck, package DMG/ZIP,
  smoke-test the packaged application, and retain artifacts for 14 days.
- The fork has no configured Apple signing/notarization secrets. This explicit
  lane creates unsigned test builds and does not change the signed release lane.
- Build Windows installers locally with reused dependencies and isolated output;
  validate the packaged application without touching the user's running profile.
- Keep package-probe data directly in its dedicated temporary boot directory,
  as required by the existing Host session-list fixture safety boundary.
- Windows NSIS, ZIP and portable outputs passed packaged boot probes; the
  packaged side-chat user journey passed all five scenario groups.
- Both native macOS Actions jobs passed build, package and Host boot checks.
  DMG/ZIP artifacts and local delivery copies are available; signing and
  interactive installation remain explicitly outside this test-build scope.
  See docs/releases/desktop-0.21.0-beta.4-package.md for exact evidence.

## 2026-10-19 - Synchronize upstream v0.21.0-beta.4

- Integrate upstream main at 589e5803a7a9f4ebf7ec1e8849c43e44b4a198f7
  (99 commits not in origin/main) on codex/sync-upstream-20261019, based on
  fork main 5f272b38bf540251263623f8b94818545d94f78b. Keep both source
  checkouts and their uncommitted work unchanged.
- Carry the existing selected-reference/temporary-side-chat and account
  benefits changes into this isolated candidate, including compact controls.
  Preserve mobile synchronization, branding, storage maintenance and account
  image generation while adopting upstream menus and work-panel width loans.
- Integrate detached Bash with temporary sessions: filter background-task
  bars by session, confirm close when a detached command remains, and stop
  that session's processes before recycling its temporary records. Ordinary
  turn abort still leaves detached commands alive; foreground tool approvals
  remain cancellable. Parent commands are unaffected by child closure.
- Retain the fourth Image mode in the new single-chip mode menu and restore
  arrow/Home/End keyboard navigation. Update affected contracts, fixtures and
  behavior specifications rather than retaining obsolete chip CSS.
- Windows candidate builds and targeted Desktop/shared/runtime/Host checks
  passed. Isolated Electron acceptance covers selected references, concurrent
  side chats, cancellation, restart, menus and account image generation;
  controlled browser acceptance covers subscription quota and manual check-in.
- This is a local synchronization, not a remote-main update or a release.
  See docs/upstream-sync-20261019.md for exact evidence and untested platforms.

## 2026-10-18 - Account subscription quota and manual daily check-in

- Add a main-owned benefits service using the existing Pi OAuth request path;
  parsed subscription/check-in projections cross main-window IPC, never tokens.
  No changes to Rust persistence, catalog routing, agent execution or mobile.
- The account feature owns quota aggregation, lifecycle and a shared panel
  used by the composer and Account settings. The compact bar is green/yellow/red,
  shows percentage on hover only, and opens every active plan's quota/expiry.
  Manual check-in refreshes wallet reward without changing subscription quota.
- Preserve the shared AnchoredMenu's fixed-layer/visibility contract. A
  real-browser geometry regression failed before the popup placement fix.
- Add controlled browser-to-IPC-to-local-HTTP acceptance plus service tests
  for permissions, error states, duplicates, cancellation and account changes.
  No personal profile, production login, paid model or server mutation is used.
- Server consent and endpoint implementation are still required. The separate
  handoff is docs/mirrorcoding-account-benefits-server-requirements.md.
- Validation: 37 related Desktop tests and 39 i18n tests passed; workspace
  dependency builds, Desktop typecheck, targeted lint/style checks and the
  Electron main/preload/renderer production build passed. Browser acceptance
  covers actual Composer and Account settings interactions with controlled
  HTTP/IPC handlers. Native Electron transport, production server parity and
  packaged-install acceptance are not claimed.
## 2026-10-25 - Simplify Codex import to continuation only

- Removed individual and bulk history-only actions from the import wizard.
  Confirmation keeps available continuation context instead of offering a
  competing archive-only choice. The renderer no longer submits historyOnly.
- Updated English and Chinese guidance. A source with no recoverable context
  explains how to choose a complete source and rescan, without creating an
  empty-context conversation. Existing imported records remain unchanged.
- Added Electron user-path regressions for single/bulk confirmation and missing
  context; the single-action assertion fails against the previous UI.

## 2026-10-15 - Upstream integration, shared branding and account image tools

- Integrated upstream 0.20.1 at 2eb333723 with the committed mobile redesign
  b1ab525b and storage maintenance release 155141316, on a dedicated worktree.
- Replaced desktop, Android launcher/splash/notification and mobile login
  branding from the supplied logo.svg. Platform assets remain generated assets.
- MirrorCoding chat exposes ListImageModels and GenerateImage rather than the
  manually configured GenerateImages entry. The bundled skill distinguishes
  account catalogs from separately configured vendor providers. No model,
  group, user settings or production credentials are invented by the agent.
- Integrated inline image chips with direct image submission: references stay
  attached while chip tokens are excluded from the provider prompt.
- Combined the two released v24 database histories into schema v25. Upgrades
  preserve both mobile revisions and upstream worktree tables in one migration.
- Kept the fork's independent worker lifecycle; upstream steering tests now
  exercise report delivery through the host queue after the parent idles.
- Reused host dependencies first. Upstream patch drift required a lockfile-
  matched install, reusing cached packages; old task dependency links were
  preserved under ignored artifacts. Node 24 and Rust 1.90 are used for checks.
- Release target: desktop and Android 0.20.2, Android versionCode 8.
  Verification evidence is tracked in docs/releases/0.20.2-validation.md.


## 2026-10-12 - Keep overflowed panel tabs inside their native hit region

- Reproduced titlebar drag loss with twelve horizontally scrolled panel tabs.
  Restoring a conversation restores its tabs; offscreen per-tab no-drag
  rectangles extended across the sidebar and conversation titlebars.
- The visible tab viewport now owns the exclusion. Its content-sized,
  shrinkable width preserves empty-header dragging without changing tab
  selection, close, pointer/keyboard reorder, session state or agent execution.
- Added a Windows Electron regression using the real WorkPanel/store actions
  and read-only native hit testing: the old source fails, the fixed source
  passes overflow, session return, scroll-back, reorder and sparse/empty tabs.
- Targeted tests (92), reorder Electron interaction, matching workspace builds,
  Desktop typecheck and Electron Main/Preload/Renderer build passed. The full
  isolated candidate started with clean synthetic sessions and the matching
  0.16.2 host; the user confirmed all three drag areas and buttons work after
  switching away and back. No paid model request or production restart was used.
- Style-token and changed/new-file unused-variable checks passed. The existing
  reorder fixture has three baseline unused loop bindings outside this change;
  the broader targeted lint reports those unchanged findings, not a clean run.
- Windows acceptance is complete for this reported path. macOS/Linux native
  dragging and an installer build were not run. This is a local fix, not a
  published release or an update applied to the user's running application.

## 2026-10-07 - Align account sync with the MC server handoff

- Desktop account sharing exposes its existing persisted pending state and
  retries transient publication failures without a manual refresh. Account
  pairing waits for server acknowledgement; local opt-out still applies at once.
- Mobile keeps offline computer indexes/history without repeatedly requesting
  relay tickets. Permission narrowing refreshes account metadata and reconnects
  with only the remaining grants. Changes arriving during discovery are retained.
- Both surfaces explain MC account/pairing errors in English and Chinese; the
  mobile pairing sheet preserves the entered code and existing authorization.
- The controlled MC fixture now uses the handoff response/status codes and
  closes peers when any previously effective grant is removed. E2E covers
  sharing retries, sleeping computers, scoped reconnection and pairing errors.
- Corrected the peer.open phone identity field in the MC increment document.
  This client work does not deploy MC or claim production joint acceptance.
- Controlled acceptance passed 46 Electron/mobile-browser checks and 48 native
  Android checks on PiMobileQA, including 610-message offline restart, durable
  history changes and reconnection after permissions narrow. Type checks and
  desktop/mobile builds passed; evidence and the tested revision are recorded in
  docs/mobile-account-sync-alignment-validation.md.

## 2026-10-06 - Session error review acceptance

- Confirmed client fixes cover delegate mutation recovery ownership, failed
  delegates incorrectly reporting completion, UTF-16 file tools and branch
  archives racing host shutdown. Invalid commands and provider interruptions
  retain their original classifications.
- Real Electron acceptance reads a Chinese PowerShell log, regenerates through
  the transcript menu, quits at completion, then restores and reads both
  branches. Controlled provider requests use no production account or quota.
- Detailed findings, automated checks, screenshots and remaining evidence
  boundaries are recorded in docs/session-error-review-validation.md.
- Final runtime/subagent/recovery checks passed 403 tests. The controlled
  delegate flow proved independent failure budgets, accurate failure status,
  unaffected sibling/parent work and successful Task resume. Native Clippy
  completed without warnings using one build job.

## 2026-10-06 - Preserve pending branch archives on quit

- Event persistence tracks terminal writes independently of active turns.
  Quit stops sidecar events and drains accepted writes before disposing the
  Rust host, preventing a just-finished regenerate archive from losing its host.
- The existing bounded shutdown behavior remains: an unavailable archive is
  reported and cannot hold the application open indefinitely.
- A real outbox/quit-handler regression reproduces the previous disposal race
  and covers successful persistence, storage errors and an unresponsive host.

## 2026-10-06 - Delegate Edit recovery isolation

- The Agent runtime now tracks Edit and shell-patch recovery per parent or
  individual subagent, so concurrent work on one file cannot exhaust another
  agent's three-failure budget.
- A subagent's exhausted mutation budget stops that subagent without reporting
  a parent-turn mutation error. New parent prompts reset only the parent's
  budget; detached subagents retain theirs until completion.
- Runtime regression tests cover same-file delegates, parent error reporting,
  and the cross-prompt lifecycle.
- Real provider-fixture acceptance now proves an exhausted delegate with earlier
  report text returns a failed Task result, while its sibling and parent continue;
  `Task(resume)` completes from the preserved chain.

## 2026-10-06 - Native Read of PowerShell logs

- Host-core file tools now read BOM-marked UTF-16LE/BE text, including
  PowerShell-generated logs, and preserve the source encoding when edited.
- Binary content and malformed UTF-16 remain rejected. The focused native
  Read/Edit regression covers the actual PowerShell log workflow.

## 2026-10-06 - Mobile account discovery and durable local history

- Adds opt-in account grants and independent per-computer directories without
  expanding existing project/session shares. MC handoff is in
  docs/mirrorcoding-mobile-account-sync-requirements.md.
- Rust schema 22 tracks each message's latest revision/tombstone separately
  from the process-local RACP cursor. No transcript body is duplicated.
- Mobile IndexedDB stores account-scoped directories, individual loaded messages,
  paging boundaries and downloaded attachment blobs. It removes the 500-row
  tail limit; local pages render before network refresh.
- Account-scoped relays keep directory subscriptions for each computer and a
  transcript subscription only for the open conversation. Changes update both
  messages and sync position transactionally.
- History paging retains its pre-request change position so concurrent deletion
  cannot revive an old page. Offline paging stops at the cached boundary.
- Directory refreshes retain notifications arriving during a request. Stale
  writes check the current authorization before opening a cache transaction;
  closed history instances cannot write back after revocation or sign-out.
  Offline restoration also filters cached directories against the saved grants.
- Android 0.16.2/versionCode 5 adds GitHub manifest checks, native DownloadManager
  progress/recovery and explicit system installation from Account.
- Serializes paging, full-message expansion, durable changes and navigation
  cache flushes so late responses cannot overwrite a newly read page.
- Mobile sync projects oversized multi-block tool messages within relay frames
  and uses the existing chunked item reader for complete content.
- Real isolated Electron/mobile-browser acceptance passed multi-computer account
  discovery, 610-row offline restart, exactly three changes after host restart,
  and grant narrowing/revocation. Android system update acceptance passed
  download/cancel/retry, restart, permission consent and covering installation.
- The final browser flow also keeps paged and expanded 90 KB content across a
  delayed changes reply and an offline restart. Model catalog failures cannot
  discard already-received transcript events.
- Rust 780 tests, fmt, Clippy, mobile 22 tests, mobile-peer 8 tests and affected
  TypeScript checks pass. The rebuilt host-runtime suite passed 120 tests with
  three declared skips. Browser account acceptance passed 32 checks and actual
  PiMobileQA acceptance passed 36, including interrupted scope pruning before
  an offline restart. Windows installer and Portable previews were built; their
  packaged application boot checks passed. Final delivery details follow in the
  acceptance record; no production calls, push or release were performed.
- Offline image acceptance also passed through the real attachment relay and
  IndexedDB, including grant revocation. Local Windows/APK delivery and exact
  validation boundaries are recorded in docs/mobile-account-sync-validation.md.
- Actual Android covering installation also retained native credentials,
  pairing, directory and transcript caches; cancellation returned safely to the
  app. The storage fixture hook exists only in acceptance builds and is absent
  from both a fresh production bundle and the delivered release-variant APK.


## 2026-10-06 - Upstream 0.16.1, mobile registration and scratch previews

- Refreshed upstream through `924a03a7b` after the initial 0.16.1 integration.
  This also includes the project-instruction root correction for external tool
  paths and its runtime/hosted-search coverage. Fork origin remains `920b12b8e`.
- Integrates upstream 0.16.1 while retaining MC catalogs, native model settings,
  Android sync, Fast, Ultra, subagent controls and ReturnToParent presentation.
  Resolves overlapping browser capture logic and recent-model selection.
- Uses MC-issued device IDs and one-time secrets, persisting them in existing
  secure stores. Restarts and grant refreshes no longer register installations.
  Honors account/sync Retry-After, handles empty error bodies and reports concrete
  pairing failures. Android follows MC's RSA-OAEP-256 login requirement.
- Opens resolved scratch HTML from temporary conversations in the native browser,
  with per-session root containment and no access to another conversation's files.
- The three superseded upstream files were moved to Windows Recycle Bin with user
  approval. This task makes local commits only; no MC deployment or paid requests.
- Controlled Electron and mobile-browser flows pass registration, rate-limit
  recovery, pairing, token rotation, restart and interactive scratch HTML preview.
  Native window capture confirms the HTML guest is visible. No model calls were
  made by this flow. Final candidate and native Android results follow separately.
- PiMobileQA native APK acceptance passed 24 checks covering encrypted credential
  persistence, pairing, chat continuation, Fast/Ultra, keyboard/Back, attachments,
  image generation/share, foreground recovery and process restart. Requests were
  served exclusively by the controlled local fixture.
- Native acceptance now also requires an empty 429 recovery and an RSA-OAEP-256
  login on Android, using a fixture that refuses plaintext when encryption is on.
- The delivery helper derives the preview APK name from the mobile package
  version; native screenshots wait for finite transitions to finish.
  It follows the account sheet's sign-out confirmation before replacing the
  controlled test package with official-origin assets.
- Aligned the MC handoff's encryption/one-time registration fields with the
  existing server contract and recorded the separate model/auth limiter scopes.
- Explicit desktop logout clears the encrypted installation secret and sharing
  scopes after account revocation; reauthorization without logout retains the
  installation identity. Runtime recovery stays compatible with the ES2022 build.
- Integration retains native clipboard routing for the new session-link action,
  adapts MC metadata to upstream's providerKey field and preserves Ultra child
  lifecycle and empty-response recovery with chronological system messages.
- Remote-host bootstrap expectations retain the fork's AR307 release source.
  Changelog checks also retain the fork's shipped 0.15.11 entry.
- Windows host regression checks found and fixed relocated capability keys using
  unnormalized path separators; project overrides now survive a profile move.
- Final executable candidate `43ab7ad2f` passed 16 Electron/browser checks and
  27 actual PiMobileQA checks against controlled MC/upstreams. Full JS builds,
  sidecar bundle, desktop typecheck, lint, 1,354 runtime tests, 1,192 shared
  source/dist tests, 20 mobile tests, 38 i18n tests and 774 Rust tests passed;
  Rust format and Clippy also passed. Detailed evidence and the non-green broad
  Windows desktop suite are recorded in the mobile acceptance README.
- Rebuilt and installed the debug-signed 0.16.1 preview APK with official-origin
  assets and no acceptance hooks. The launch check stops at login; production
  authentication/pairing and MC limiter deployment remain unverified.

## 2026-10-01 - Ultra automatic asynchronous handoff

- Successful Ultra Task batches now end the parent turn through pi's native
  finishTurn hook after all workers start and tool results enter history.
  The composer becomes idle without cancelling background subagents.
- The existing silent host wake queue resumes integration on worker settlement,
  including workers that finish during dispatch. No polling, longer wait,
  additional scheduler or MC interface is introduced.
- A single policy source aligns Ultra system guidance, Task description and
  startup feedback. Ordinary delegation, explicit-model errors, Stop and resume
  semantics remain intact. Failed-only dispatches still get parent feedback.
- Added real-loop regression coverage and isolated Electron user journeys for
  parallel handoff, editable drafts, staggered/rapid completion and silent wake.
  Explicit user input admitted at the boundary keeps its steering continuation
  instead of waiting for worker settlement.
  Final candidate 7528d904a passed 351 targeted runtime tests and 10 isolated
  Electron checks, with rebuilt sidecar/Desktop and affected typechecks.
  Evidence and scope are recorded in the subagent acceptance README. No live
  preview restart, paid calls, push or release were performed.


## 2026-10-01 - Truthful subagent lifecycle and channel selection

- Background reports now use host-owned queue provenance. Internal wake turns
  reach the parent without synthetic user bubbles or visible queue markers;
  ordinary user text that resembles a wake marker stays ordinary user input.
- Worker cards retain their real running state when the parent stops. Added
  small individual stop buttons and a group stop-all button, reusing TaskStop's
  runtime cancellation path. Pending cancellation is never shown as stopped.
- The delegated-model catalog lists exact provider/model keys for every eligible
  channel. MC account models own opt-in/settings while group providers bind the
  route. Stale account defaults no longer hide other available groups.
- Task reports actual model/channel/group. Explicit overrides and resume cannot
  fall through a definition's alternative models. Resume preserves group identity
  with the transcript; Ultra guidance does not authorize silent takeover.
- No database table, MC endpoint, credential exposure, push or release changes.
  Controlled Electron acceptance passed 6/6 journeys on candidate d5cd00969;
  602 targeted tests, affected typechecks and runtime/Desktop builds passed.
  Validation details are in apps/desktop/test/e2e/subagents/README.md.
  The user's live preview remains untouched; production calls were not tested.

## 2026-10-01 - Native conversation ID copying

- Fixed the sidebar context-menu copy action failing with browser clipboard
  permission denial. It now uses the existing preload IPC architecture and
  Electron Main native clipboard writing instead of navigator.clipboard.
- Added a string-only, main-window-only clipboard write channel; plugin
  permissions, other copy actions, sessions and subagent settings are unchanged.
- Reproduced the failure in an isolated Electron window before the fix. The
  same real context-menu flow then passed with browser clipboard writes denied,
  including Chinese/light reload, English/dark feedback, invalid input and
  non-main sender rejection. Evidence: `.artifacts/clipboard-fixed/`.
- Shared protocol tests passed 14/14; sidebar and clipboard regressions passed
  32/32. Shared, i18n, runtime and Desktop TypeScript checks passed; sidecar and
  Electron builds passed. No provider calls, user-profile changes or release.

## 2026-10-01 - Ultra session collaboration

- Added persistent Ultra to the native desktop reasoning slider and mobile
  model sheet. It resolves explicit native capability, never a wire Ultra enum.
- Reused Task workers with proactive bounded delegation and independent child
  reasoning. Authorization, Fast and planning permissions remain independent.
- Idle parent model changes retain background workers. Both clients display
  accepted child model/group/reasoning. Fixed Task completion persistence found
  by real Electron acceptance so history reload no longer revives finished work.
- Architecture: shared/ultra resolves levels; agent-runtime/ultra-policy owns
  strategy; Rust session KV owns selection; existing clients own presentation.
- Local validation and its production boundary: docs/ultra-validation.md.
  No MC server changes, push or release.
- Runtime phase: use one delegation policy source, resolve explicit child
  reasoning before launch, retain authorized resume bindings, and rebind only
  an idle parent so live workers are not cancelled by its next-turn selection.
- Acceptance phase: add actual Electron/Android Ultra scenarios, extend the
  mobile handoff contract without MC endpoints, and document local evidence.
  Full host tests cover search projections as well as saved session state.
- Final candidate c7b640280: 88 Electron/mobile-web and 24 native Android checks
  passed on controlled services. Host tests passed 705/705; focused runtime
  352/352 and desktop 134/134. Live model decomposition remains untested.

## 2026-09-25 - Relay binding carrier fallback

- MirrorCoding relay binding lookup now accepts the explicit local binding
  header plus the temporary local key carried in standard `Authorization`,
  `x-api-key`, or `api-key` headers. These fallback values are consumed only
  by the loopback relay and are never forwarded to MirrorCoding.
- Added focused relay-key tests for explicit, adapter, and malformed headers.
- Rebuilt the desktop main process and restarted the isolated preview after the
  fix; the current test window is using the new relay code.

## 2026-09-24 - Native model configuration reuse

- Replaced the custom MirrorCoding model form with the existing
  `ModelSelectionPanes` and `useModelSelection` flow used by API-key services
  and vendor accounts. Context limits, max output, reasoning levels, model
  capabilities, aliases, ordering, and persistence now share the native
  provider implementation.
- Kept only the MirrorCoding-specific group selector as an extension rendered
  inside the native advanced binding row. Managed catalogs disable hand-typed
  custom models and save the complete binding list through the account Provider.
- Added regression coverage proving the management section stays visible before
  synchronization and uses the shared picker rather than a duplicate form.

## 2026-09-24 - Dev relay and model-management fixes

- The MirrorCoding model settings section now stays visible while the account
  catalog is empty or still synchronizing, instead of disappearing entirely.
- Desktop development startup now rebuilds the Node sidecar bundle before
  launching Electron. This keeps the provider-scoped loopback relay header in
  the actual runtime bundle and prevents `relay_binding_missing` responses
  after source changes.
- Rebuilt host-core and the sidecar against the current account-scoped
  Provider implementation; the isolated profile now contains the account
  projection with 12 groups and 51 models.
- Validation: desktop typecheck, style-token lint, agent-runtime typecheck,
  provider-binding tests 29/29, and desktop model-configuration tests 29/29
  passed. The running Electron preview uses the rebuilt host and sidecar.

## 2026-09-24 - Model-first account provider and group-aware relay

- Added a stable account-scoped MirrorCoding Provider projection alongside the
  existing per-group rows. The account row aggregates every authorized model
  and group, while group rows remain available for historical session routing.
- Extended `ModelBinding` with the selected MirrorCoding group, model-level
  temperature, and protocol metadata. Account model settings now own context,
  output, reasoning defaults, and temperature; runtime launches apply those
  values even when the session uses a retained group row.
- Updated the Electron relay to resolve `model + groupId`, inject the selected
  group header, validate current catalog access, and route chat/image requests
  through the authenticated MirrorCoding account. Mobile and image catalogs
  use the same group projection.
- Reworked the MirrorCoding model settings section around account-level models
  and group choices, added localized group/default labels and a temperature
  field, and kept ordinary API-key/vendor providers unchanged.
- Validation: shared tests 1032/1032, i18n tests 27/27, desktop model-config
  tests 28/28, desktop typecheck, shared/agent-runtime builds, Rust fmt, and
  the focused host-core synchronization test passed. Full host-core clippy
  remains blocked by four existing warnings outside this change; one stale
  MirrorCoding catalog fixture still omits required image capability fields.

## 2026-09-21 - Android companion implementation

- Added the MC-team requirements handoff, scoped online-sync domain spec and
  architecture decision. MC retains device/grant metadata; desktop owns
  transcripts, attachments and all task execution.
- Exposed browser-safe RACP client/framing entry points and shared the protocol
  error class between browser and Host. Desktop share UI, scoped relay and the
  React/Capacitor Android implementation are integrated in follow-up commits.

### Desktop sync implementation

- Added opt-in project/session sharing, centered pairing dialogs and the account
  page's mobile device manager. Main owns the outbound MC relay; the restricted
  mobile peer checks current sharing scope for history, commands and attachments.
- Reused AgentHost queues, permission/plan approvals and questions. Mobile Stop
  uses the same immediate interruption path as the desktop composer. Client
  message IDs remain stable through the Rust-backed queue and process restart.
- Reused ImageService for mobile generation and result downloads. Admission now
  acknowledges only after parameter validation and user-message persistence so
  an invalid image request retains the mobile draft and reference images.
- Kept attachment access tied to explicit session messages and chunked transfer.
  Session history uses Rust's bounded query instead of loading every message.
- AgentHost 26 tests, host ports 4 tests, Rust queue 10 tests, shared 876 tests,
  RACP 21 tests and i18n 25 tests passed. Desktop production build, typecheck,
  repository lint and Rust formatting passed; Clippy completed with one existing
  unrelated `user_skills.rs` warning.
- Real isolated Electron/mobile browser flows have exercised pairing, scope
  isolation, history, continuation, queues, immediate stop, questions, approval,
  photos, reconnect, image generation, restart and revocation. Final candidate
  counts and native Android acceptance are recorded after the remaining checks.

### Android client implementation

- Added a React/Capacitor 8 application targeting Android SDK 36 (minimum 24),
  using PI's design tokens, launcher assets, English/Chinese and light/dark UI.
- Native secure storage retains mobile credentials without storing passwords.
  Views cover pairing, shared work, history, tools, plans, questions, approvals,
  queue state, chat continuation and desktop-selected image generation.
- System file picking, chunked upload, image preview, save/share and reference
  reuse work through the same scoped desktop connection. Drafts survive network
  reconnect and foreground return; uncertain submissions are checked on desktop.
- Fixed browser fetch binding, transient send acknowledgement recovery, live
  mode updates, snapshot/stream merging, Android Back and persistent send errors
  found while exercising actual interfaces. No separate mobile agent exists.
- Mobile typecheck and five service/user-path tests passed. Scoped Biome lint
  checked 21 mobile and locale files. Native APK runs have already exercised
  login, pairing, continuation, keyboard layout, foreground restore, native file
  picking, image generation, preview, share and reference reuse. Final native
  restart/visual evidence and the installable package are recorded next.

### Android visual refinement

- Native acceptance on Android 15 / WebView 124 passed 19 checks, including real
  secure credential recovery after force-stop/relaunch, native picker and share,
  reference generation, foreground reconnect and Back navigation.
- Screenshot review found light system-bar gutters around the dark application.
  The existing Capacitor SystemBars API now follows the chosen theme, with a
  small Android appearance bridge for older WebViews' native inset background.
  Removed the conflicting legacy fullscreen keyboard-resize option and use
  Capacitor's safe-area values. Final native validation reruns this refinement.

### Plan approval recovery

- The expanded real desktop/phone scenario reproduced a pending plan disappearing
  when its planning turn finished. AgentHost now closes only turn-bound tool
  approvals at turn completion and restores durable Plan/Goal approvals from
  Rust during snapshots for phone reconnect or AgentHost recreation while the
  Rust host remains available. Full desktop restart retains the existing Rust
  behavior of marking pending proposals interrupted; it does not leave those
  proposals available for approval.
- Added regressions that fail on the previous lifecycle and pass after the fix:
  32 AgentHost/approval checks passed, followed by all 21 RACP checks. AgentHost,
  RACP and Electron were rebuilt before rerunning the visible approval flow.

- Native screenshot review also caught a launch-theme action bar appearing when
  Android edge-to-edge initialization ran before Capacitor applied NoActionBar.
  Initialization now runs after the bridge activity's theme setup.

### Final companion acceptance and delivery

- Executable candidate `d2e5917ef4ac8558e40196e9f4446c1f1278249c`, base main
  `996922fa729870e88ed9e439aa6959e388c12f91`; refreshed origin/main is unchanged.
- Actual isolated Electron/touch-browser acceptance passed all 41 checks without
  renderer/cleanup errors. Actual Android 15/WebView 124 acceptance passed all
  19 checks, including native secure storage, picker/share, keyboard, reference
  generation and process restart. Settled EN/ZH light/dark screenshots were
  reviewed, with the corrected native header and system bars.
- Rebuilt the official-origin preview APK, installed it and verified the native
  login screen with no acceptance hooks and no production login submission.
  Package and reports live under `D:/piformc-artifacts/mobile-companion`.
- Workspace package builds, desktop/mobile typechecks and builds, relevant
  tests and lint passed as detailed in `docs/mobile-companion-delivery.md`.
  MC-team integration, physical-device coverage and production deployment remain
  external acceptance. All implementation commits stay local in this worktree.

## Project and source baseline

This branch starts from upstream PI-Desktop `920b12b8e` (0.15.6, 2026-09-24)
and adds MirrorCoding support without replacing upstream agent, image, plan, or
remote-host implementations. The desktop application remains an Electron
renderer plus Electron main process, Rust `host-core` persistence/runtime, and
Node agent sidecar. The Android companion will be added as a separate
Capacitor application after the desktop relay contracts are in place.

## Architecture map

- `apps/desktop/src`: React renderer, chat composer, model/mode controls, plans,
  images, settings, and work panels.
- `apps/desktop/electron/main`: Electron orchestration, IPC registration,
  provider/runtime bridges, image service, and remote-host lifecycle.
- `crates/host-core`: authoritative persistence, provider records, sessions,
  plans, and RPC contracts.
- `packages/agent-runtime`: Node sidecar agent execution, tools, image
  generation, and provider adapters.
- `packages/shared`: cross-process protocol and typed data contracts.
- `apps/mobile` (planned): Capacitor Android shell for scoped MirrorCoding
  session sync and continuation.

## Current baseline

- Source: `origin/main` and `upstream/main` at `920b12b8e`.
- Branch: `codex/mirrorcoding-new-baseline`.
- Remotes: `origin` is `AR307/PI-Desktop`; `upstream` is
  `vastsa/PI-Desktop`; `legacy` is the old local repository used only for
  audited comparisons.
- Upstream already provides generic image generation, image attachments and
  persistence, Plan/Goal/AskTool workflows, reasoning-level controls, and the
  RACP remote-host foundation.

## Migration status

1. MirrorCoding account lifecycle now uses the fixed `pi-desktop` PKCE contract,
   safeStorage, single-flight access-token refresh, revocation retry records,
   catalog parsing, managed-provider sync, and a localhost request relay.
2. The relay keeps MirrorCoding access/refresh tokens in Electron main and gives
   the sidecar only a per-session local key, selected route, and group header.
3. MirrorCoding image catalog capabilities and image-generation/edit relay
   bindings are now parsed and routed through the same local relay. Reference
   images use the documented JSON data-URL shape, while credentials remain in
   Electron main.
4. Mobile-sync shared contracts, scoped desktop relay service, pairing UI, and
   attachment/image forwarding are implemented. Android client and mobile
   configuration controls remain follow-up work.
5. Window sizing, panel dragging, and Plan prompt-question behavior have been
   migrated with focused regression coverage.

See `docs/mirrorcoding-v2-migration-audit.md` for evidence, boundaries, and
the staged acceptance plan.

## Mobile sync contract

The mobile-sync contract adds restricted project/session sharing types and IPC
channel names. `MobileDeviceCredentials` encrypts the MC desktop device
identity with Electron `safeStorage` and writes it atomically. The optional
`MobileSyncService` IPC seam validates pairing, cancellation, refresh, and
grant-revocation inputs without changing the existing remote-host protocol.

The relay and catalog image capability layer are present. Desktop scope checks
cover history, continuation, approvals, attachments and image jobs; Android
client and MC service integration are migrated in the next commits.

## Latest implementation update

- Added strict parsing for MirrorCoding image generation/edit capabilities,
  including supported sizes, qualities, aspect ratios, reference paths, and
  maximum output count.
- Added image route bindings to managed providers and a main-process relay path
  for JSON generation and reference-image requests.
- Added MirrorCoding image-model filtering to chat/default-model selection so a
  model is only offered for a chat request when the catalog declares a chat
  route.
## Validation

The shared, agent-runtime, and desktop TypeScript builds pass in this worktree.
The workspace currently runs Node `22.12.0`; the repository declares
`>=22.19.0`, so final release validation must rerun under a supported Node
runtime. Rust validation is still pending.

The image contract now includes a main-process generation task, local
attachment persistence, and image-generation IPC channels. The desktop image
UI and agent tools remain the next migration stage.
<!--
## Where future improvements belong

| Requested change | Primary implementation area | Representative usage to verify |
| --- | --- | --- |
| Chat layout, input, rendering, navigation | Renderer `features/`, `components/`, `stores/slices/`, and `styles/` | Send a prompt, read a streaming response, switch sessions, resize the window. |
| Provider connectivity or resilience during network fluctuations | Agent `provider-retry.ts`, `provider-transport-recovery.ts`, `node-proxy.ts`, and `provider-binding.ts` | Temporary disconnect/rate limit during a real turn; observe recovery and stop behavior. |
| Agent context, instructions, compaction, delegation | `packages/agent-runtime/src/` | Continue a long conversation, invoke a tool, and follow a delegated task. |
| Local files, shell execution, persistence | Rust `tools/`, `sessions.rs`, `transcripts.rs`, and `db/`, with corresponding shared contracts | Open a project, execute the affected operation, reopen the session. |
| Plugins, Skills, or MCP | Existing desktop domain services, Rust plugin modules, SDK, and runtime bridges | Install/enable the affected capability and invoke it from its actual UI or agent entry. |
| Remote workspaces | Desktop `main/remote/`, `apps/pi-host/`, `packages/racp/`, and shared runtime | Connect to a host, run a task, disconnect/reconnect, inspect its conversation. |

Source inspection already found provider retry and transport-rebuild modules;
network recovery work should start there. Their presence is not proof that all
failure scenarios work. No network-failure experiment was run during initial
onboarding; MirrorCoding acceptance below records the later local fault checks.

The renderer already has feature modules and store slices. Several backend
files remain large: `rpc/mod.rs` has 8,679 lines, agent `runtime.ts` 7,683,
`sessions.rs` 6,131, and desktop `plugin-runtime.ts` 5,655 at the reviewed
revision, including inline tests where present. These are navigation and
maintenance hotspots, not measured performance defects. Improve the module
needed by an actual request rather than starting a repository-wide rewrite.

## Initial onboarding verification snapshot

- Full, non-shallow clone completed; source revision and workspace manifests
  checked. The original `main` checkout had no local modifications.
- Default shell Node is `22.12.0`, below the declared requirement. An existing
  bundled Node `24.19.0` was located, and pnpm `11.18.0` successfully executed
  with that Node selected for the child shell. No global toolchain was changed.
- Rust/cargo `1.86.0`, the Windows MSVC target, and Visual Studio 2022 C++ tools
  were detected. Dependency compatibility is not established by detection.
- Dependencies have not been installed. Application compilation, desktop
  launch, visual interaction, E2E, remote connection, and real provider calls
  have not been run. This is an architecture baseline, not runtime acceptance.
- Existing user-path checks include `test:e2e:boot`, `test:e2e:transcript`,
  `test:e2e:composer-paste`, `test:e2e:subagents`, and `test:e2e:remote-host`.
  Select checks around the requested behavior when implementation starts.
- Repository workflow documentation has drift: root `AGENTS.md` forbids local
  main as an integration branch, while parts of `docs/spec/06-delivery/` still
  describe local-main integration. This onboarding follows root policy and
  keeps its documentation on `docs/architecture-onboarding` in a dedicated
  worktree. No delivery-policy files were rewritten.

## Update log

### 2026-09-21 - PI image-generation handoff and desktop foundation

- Scoped the implementation to PI-Desktop. The MirrorCoding server is treated
  as an external dependency for this task.
- Added shared image-generation capability, request, result, and per-session
  selection contracts. MirrorCoding providers now retain image capabilities
  alongside their existing chat routes, and the Composer model projection can
  distinguish chat-capable and image-capable models.
- Added [MirrorCoding image-generation requirements](docs/mirrorcoding-image-generation-requirements.md)
  for the separate service team. It defines the catalog fields, authorization
  paths, JSON/multipart requests, response shapes, and local fixture coverage.
- No credentials, production configuration, or service deployment were used.

### 2026-09-21 - Main-process image relay and durable generation

- Added a main-process-only image relay. It validates the latest account catalog,
  URL-encodes the selected group, keeps Bearer credentials out of renderer and
  sidecar requests, and sends either JSON generations or multipart edits.
- Added image IPC for generation and cancellation. Base64 and downloadable URL
  results are stored as content-addressed local attachments and appended to the
  current session as an assistant image message with the selected model, group,
  multiplier, and declared options.
- Added shared contract tests for option filtering, reference support, count
  limits, and capability parsing. Desktop typecheck passed after the relay and
  IPC wiring.

### 2026-09-20 - Work-panel dragging and browser resize

- Moved the tab-strip drag exclusion onto individual tabs, leaving header
  whitespace available to the native window while keeping controls clickable.
- Reproduced Chromium restoring a 360px capture viewport after the native
  browser had already grown to 750px. BrowserPane now queues screenshot work
  and applies the latest requested bounds after capture, including failures.
  Both the screenshot API and raw CDP capture share that lifecycle.
- Added a real Electron regression runner with a loopback responsive fixture,
  isolated profiles, retained geometry evidence and guest screenshots. It covers
  eight capture/resize overlaps, concurrent captures, capture failure recovery,
  panel maximize/restore, native window resizing, collapse/reopen and tab controls.
- Desktop build, typecheck, lint and 79 relevant existing tests passed. The
  Electron runner passed 16 geometry scenarios and tab control interactions.
  No Rust or provider changes were made; no paid API or account was used.
- Native mouse double-click on the fixed header invoked OS maximize. The
  automation drag gesture did not move either the panel header or the unchanged
  chat header, so it does not establish a successful OS drag. The built fixed
  window remains open for the user's direct drag check.
- Implementation stays in `codex/window-drag-browser-resize`, based on the
  existing MirrorCoding feature and refreshed `origin/main` at `996922fa`.
  Delivery is local only; application profiles and artifacts remain outside Git.
- Candidate `60bd65c2`, refreshed against base `996922fa`, passed the complete
  browser-layout runner on Windows / Electron 43.6.0. Visual review confirmed
  one-column 360px and three-column 650px/825px pages. Evidence is retained in
  `D:/piformc-artifacts/window-layout/candidate`; this record changes no code.

### 2026-09-20 - MirrorCoding account and model usage

- Added main-owned PKCE account lifecycle, OS-encrypted credentials, coalesced
  catalog/refresh work, revoke-only retry records and the loopback streaming relay
  under `apps/desktop/electron/main/mirrorcoding/`.
- Rust projects account/group identities into existing managed provider rows;
  shared contracts and host protocol are version 12. No database migration was
  added, and disabled historical providers retain session references.
- Added Settings Account, optional first-launch welcome, explicit default
  selection, and model-then-group menu with actual multipliers/dynamic billing.
  Welcome and confirmation dialogs use viewport centering, focus containment and
  narrow-window sizing. Existing manual providers remain separate.
- Resolved native model metadata/protocols and verified actual reasoning effort,
  Anthropic budget and Gemini thinking requests through the real desktop. Added
  request-scoped Google SDK transport support after observing its rejection of
  custom fetch, and prevented automatic MirrorCoding replay after partial output.
- Actual Electron + local MirrorCoding browser consent + controlled upstream
  acceptance passed authorization, skip/restart, selection, native streams/tools,
  inherited subagents, auxiliary calls, pre-output retries and active continuation.
  HTTP/Rust recovery acceptance passed 27 account/relay fault scenarios. Targeted
  agent-runtime tests passed 91 cases; Rust provider tests passed 39 cases.
- Added the feature specification, ADR 0299, unreleased changelog, and repeatable
  local acceptance instructions. Production-domain authorization, real paid model
  behavior, OS default-browser association and installer packaging remain outside
  the completed local fixture verification.
- Delivery remains local commits only. Test profiles, screenshots, logs and
  generated credentials stay outside Git; no service is deployed or pushed.

### 2026-09-20 - MirrorCoding visual and delivery verification

- Centered the welcome and running-task confirmation against the viewport, with
  focus containment and narrow-window sizing. Changed group rows to place the
  name/rate on the first line, with description and reasoning on separate lines.
- Actual desktop acceptance now includes direct welcome login, skip/settings
  login, restart, group keyboard navigation, dismissing the active-task dialog,
  and confirmed logout while an ordinary provider continues its own request.
- JS workspace build, desktop typecheck, lint, Rust formatting/build and clippy
  succeeded. Clippy retains an existing `useless_format` warning in
  `crates/host-core/src/user_skills.rs:921`; the desktop bundler reports large
  chunks. Desktop targeted tests passed 123 cases, shared tests 870, i18n 25;
  the final menu-only rerun passed 23 cases after the layout change.
- Host-runtime tests passed 28 of 29. The existing launch-resolver test expects
  `/data/scratch/s1` while Node's `path.join` produces Windows separators.
  Both the resolver and that test are unchanged from `origin/main`; this is a
  pre-existing Windows test portability issue, not a MirrorCoding runtime failure.
- Refreshed `origin/main` before candidate preparation; it remains
  `996922fa729870e88ed9e439aa6959e388c12f91`. No main checkout, server deployment,
  real account, paid provider, or published branch was used for acceptance.
- Final task candidate `4f22ee42a88d1e8695bd25173745ff30306bb572` includes that
  base. Its Electron/browser suite passed all 47 checks and its HTTP/Rust
  recovery suite passed all 27 checks. Local artifacts are retained under
  `acceptance-candidate` and `recovery-candidate` outside this worktree. Screenshots
  confirm centered dialogs in both themes and readable model/group rows.
- Validation environment: Windows, Node 24.19.0, pnpm 11.18.0, Rust 1.90.0,
  Electron 43.6.0, headed Edge, isolated Docker MirrorCoding authorization, and
  controlled HTTP/SSE model responses. The following documentation-only commit
  records results; it does not change the tested executable source.

### 2026-09-20 - Initial architecture onboarding

- Cloned the requested GitHub fork and retained its full history.
- Added this source-backed map of packages, process boundaries, prompt flow,
  development commands, and concrete improvement entry points.
- Recorded actual toolchain checks and the untested runtime scope.
- Documentation-only change; no application behavior changed. Delivery is a
  local commit only, with no push or pull request.
-->


### 2026-09-21 - Direct and agent image generation

- Completed a separate image task path: Node uses pi ImagesProvider; main owns
  MirrorCoding loopback authentication, job cancellation and attachment handling;
  Rust stores per-session settings and image transcript content blocks.
- Added the split mode picker, capability-specific model/group choices, declared
  image parameters, durable cards, preview/save/reference reuse and URL retries.
- Added ListImageModels and GenerateImage as runtime tools, with read-only
  planning behavior and cancellation across the existing host-local tool bridge.
- The desktop remains based on the committed account/window fixes and current
  origin/main. Work is confined to codex/image-generation; no MirrorCoding
  server repository, production profile or deployed domain is modified.
- Added the server handoff, feature specification, architecture decision and a
  real isolated Electron protocol acceptance driver. Initial desktop runs proved
  direct generation, all three reference routes, autonomous tool generation,
  persistence, anonymous download retry, cancellation and refresh. They exposed
  a zero message-window request and missing mode-menu arrow handling, both fixed.
- JS builds, desktop typecheck, lint, 876 shared tests, 25 i18n tests and 72 Rust
  session tests passed before candidate preparation. Candidate verification and
  final visual review are recorded separately after execution.
- The expanded Electron run passed 44 checks including permission changes and
  ordinary chat after sign-out. A follow-up download-cancellation scenario
  reproduced a completed-status bug; cancellation now retains pending downloads
  and the prompt instead of reporting success. The final candidate reruns it.
- The complete workspace JS build, final desktop typecheck, lint and Rust format
  check passed. Targeted agent runtime tests passed 218 cases and desktop image/
  model/transcript tests passed 47 cases. Host-runtime retains the unchanged
  Windows separator assertion described above (28 of 29 pass); no installer or
  paid/deployed MirrorCoding acceptance is claimed.
- The older delivery workflow document still describes local-main integration.
  This task follows the supplied root policy and local-only delivery instruction:
  validation and commits stay in the dedicated task worktree.
- Candidate 699f709c proved that stopping an image download preserves its prompt
  and aborted status, then exposed the empty-text image error card being hidden
  by compact transcript grouping. Image results now remain visible outside that
  disclosure so the retained download can be retried immediately.
- The same scenario also caught live message completion discarding empty-text
  image failures before rendering. Terminal projection now retains image result
  rows, including cancelled results with pending downloads.
- Candidate 071ca66f passed all 46 Electron checks with no live or shutdown
  renderer errors. Visual capture waits for the sidebar transition and completes
  notification dismissal before recording the narrow layout.

### 2026-09-21 - Image generation final acceptance and handoff

- Task candidate: `28a74eac1ba8f6ccb13b427ead124e1c7c964741`; base main:
  `996922fa729870e88ed9e439aa6959e388c12f91`. The branch includes that base and
  remains local in the dedicated `codex/image-generation` worktree.
- `apps/desktop/test/e2e/images/acceptance.mjs` passed all 46 checks using actual
  Electron, Rust, Node sidecar, an isolated profile and controlled local HTTP/SSE
  image/chat endpoints. Both live and shutdown renderer error lists are empty.
  The run covers direct and agent generation, declared parameters, reference
  routes, cancellation, download-only retry, account/group recovery, persistence,
  planning restrictions and ordinary provider use after MirrorCoding logout.
- Reviewed the settled Chinese dark and English light 600px views, the regular
  1200px layout and centered preview. Controls and image cards remain usable.
  Screenshots, request evidence and the report are in
  `D:/piformc-artifacts/images/acceptance-final`, outside version control.
- The final desktop build, typecheck and lint passed. Additional transcript
  verification passed 28 turn/process checks and 13 session-history checks.
  Earlier workspace/Rust/shared/runtime checks and the unchanged Windows
  host-runtime test limitation are recorded above.
- `docs/mirrorcoding-image-generation-requirements.md` is the server-team handoff.
  It defines the exact catalog, authorization, reference normalization, response
  and acceptance contract used by PI. MirrorCoding implementation/deployment,
  paid upstream tests and installer packaging remain separate delivery work.
  This documentation-only record changes no tested application source.

### 2026-09-21 - Mobile interface and per-session controls

- Reworked the React/Capacitor companion around a compact conversation header,
  auto-growing composer, shared bottom-sheet/full-screen/confirmation surfaces,
  Android Back handling, safe areas, reduced motion and stable transcript
  scrolling. Account, pairing, project and session views now use the same visual
  hierarchy and PI light/dark tokens.
- Added phone-side Agent, Plan, Goal and Image selection; searchable desktop chat
  and image catalogs; MirrorCoding model-to-group selection with actual ratios;
  reasoning levels; and service-declared image size, ratio, quality and count.
  Chat and image choices remain separate. Model changes visibly reset unsupported
  parameters and clamp image count; invalid reference images stay in the draft
  with an actionable error.
- Added scoped `session/modelCatalog` and `session/configure` mobile operations.
  Electron builds display-only choices from usable desktop providers and the
  image service, while Rust remains authoritative for session state. A running
  task keeps its captured configuration; model/group/reasoning changes are saved
  for the next turn, while mode changes remain blocked during work or approval.
- The controlled Electron/mobile-browser acceptance passed all 59 checks with no
  renderer or cleanup errors. It exercised the real desktop, Rust host, Node
  runtime and phone UI across pairing, history paging, streaming, queued turns,
  questions, approvals, attachments, reconnect, all four modes, model groups,
  reasoning, cross-model image-option cleanup, revocation and 320px Chinese
  light-mode layouts.
  Reviewed screenshots show no overlap, clipping or horizontal overflow.
- Workspace JS build, desktop/mobile typechecks and builds, repository lint,
  shared/i18n/AgentHost/RACP/mobile/catalog tests, Rust formatting and relevant
  configuration tests passed. Clippy retains the existing `user_skills.rs`
  warning. Full host-core and pi-host suites retain only their existing Windows
  path/permission assertions; the changed configuration tests pass.
- Capacitor Android sync and Gradle `assembleDebug` succeeded. The installable
  debug APK is at
  `apps/mobile/android/app/build/outputs/apk/debug/app-debug.apk` (about 5.35 MiB).
  A new native-emulator interaction run could not start because local WHPX
  reported too many emulator instances; no AVD or lock file was removed. The
  earlier companion native run remains baseline evidence, not a claim that this
  UI revision was re-executed on Android.
- Normalized the migrated mobile configuration sheet so image-mode controls
  remain cleanly formatted and pass repository whitespace checks.
- Added the shared mobile, image, and sync namespaces to the Portuguese locale
  fallback so every shipped locale satisfies the catalog contract.
- Aligned the desktop pairing dialog with the normalized MirrorCoding account
  display-name field used by the current account state.
- Fixed local image-tool cancellation to notify Host after aborting the local
  controller, keeping desktop and mobile cancellation state consistent.
- Made the launch-resolver scratch-directory assertion use the platform path
  helper so the host-runtime suite passes on Windows as well as POSIX systems.
- Restored the missing host-core import for the MirrorCoding provider metadata
  used by managed-provider synchronization.
- Removed a duplicate mobile IPC registration left by the relay merge; desktop
  startup now installs each mobile channel exactly once.
- Added a host-core contract test for the MirrorCoding group/model sync payload
  used by the desktop account catalog refresh.
- Aligned Rust image-route deserialization with the shared route object shape so
  image-capable groups no longer fail whole-catalog synchronization.
- Preserved the catalog image-model capability map in Rust Provider reads so
  desktop and mobile image pickers can see declared generation/edit parameters.
- Restored the desktop two-level MirrorCoding picker: model IDs are deduplicated
  across groups, then the user chooses the concrete group and multiplier.
- Kept the pending model ID while entering the group submenu so the available
  group rows are retained during the selection transition.
- Allowed logged-in MirrorCoding image Providers to submit without exposing a
  renderer-side secret; their credentials remain main-process owned.
- Forwarded provider-scoped relay headers into pi-ai chat models so Agent tool
  calls use the same main-owned MirrorCoding binding as direct image requests.
- Removed the relay's incorrect Origin-header rejection; the per-binding
  random key remains the sidecar authentication boundary for pi-ai requests.
- Avoided reloading MirrorCoding provider model rows when opening the picker;
  the account catalog is already authoritative, preventing menu rows from being
  detached during group selection.
- Made local relay binding/method denials return non-secret diagnostic error
  codes instead of an empty 403 body.
- Added a model-first MirrorCoding configuration section. Managed group rows no
  longer appear as ordinary API-key channels; each model expands to its groups
  and edits context, output limits and reasoning defaults per group.

## Release Candidate

- Windows installer: apps/desktop/release/PI-Desktop-Setup-0.15.6.exe.
- Windows portable ZIP: apps/desktop/release/PI-Desktop-Portable-0.15.6.zip.
- Android release APK: apps/mobile/android/app/build/outputs/apk/release/app-release-unsigned.apk.
- Release validation used Node 24.19.0, Rust 1.90.0, Java 21 and the single
  PiMobileQA / emulator-5554 instance. The APK is unsigned because no release
  keystore is configured in this workspace.

## 2026-09-29 - MC Claude routing

- Centralized original-ID Claude chat selection for MC catalog, bindings and
  relay validation; new bindings override stale persisted OpenAI routes.
- Retained model/group authorization and image routing, without fallback.
- Added controlled relay HTTP coverage for path, unchanged payload, encoded
  Chinese group, denied alternate path and permission removal.

## 2026-09-29 - Non-destructive response completion and continuation

- Added a shared runtime outcome classifier for empty, thinking-only, explicit
  truncation, interruption and cancellation, across main/delegate/one-shot calls.
- Limited genuine-empty retries to one; blocked automatic replay after text,
  thinking or tool output, even with infinite retry. Preserved pre-output retry
  budgets, Retry-After, completed tool context and internal completion notices.
- Stored minimal native replay blocks and safe final-wire diagnostics in existing
  Rust message meta, without a new table. Unsigned partial thinking remains
  display-only and incomplete tool parameters do not execute.
- Reused desktop Continue and added mobile Continue with localized explanations,
  append-only history, restart recovery, and preservation of unsent drafts.
- Added native adapter tests and controlled Electron/mobile recovery acceptance.
  Updated runtime/error specs, recovery ADRs and acceptance scenarios. Production
  MC/Kiro calls, pushing and release publication remain outside this task.
- Reused the established native catalog capability resolver for published Claude
  aliases, so dotted aliases retain adaptive effort options, including max.
- Verified real isolated Electron, Rust and mobile-browser flows against local
  MC authorization/relay and native SSE, including restart and explicit Continue.
  Generic provider acceptance preserves pre-output retry and completed tools.
- Bound mobile acceptance waits to the newly submitted terminal message, not a
  potentially earlier idle relay snapshot; cancellation waits for its abort row.
- Bilingual screenshots wait for the startup surface to dismiss and verify the
  localized Continue control is actionable, including long mobile history.
- Explicitly use the shared primary-button variant for Continue, avoiding the
  secondary hover fill that reduced text contrast in the light theme.
- Recorded final candidate evidence in docs/response-recovery-acceptance.md:
  20 native desktop/mobile checks, five ordinary-provider flows, targeted
  runtime/relay/locale tests, builds and types. Two source-confirmed baseline
  test inconsistencies and production/native-Android boundaries remain explicit.

## 2026-09-30 - Conversation ID access

- Restored Copy conversation ID in the sidebar context and overflow menu for
  ordinary users. Only Open session path remains developer-only.
- Updated the regression test and UX/E2E specifications. Confirmed the exact
  session ID reaches the native clipboard from the actual Electron menu with
  developer mode disabled; no credentials or session content are copied.

## 2026-09-30 - Claude upstream investigation closure

- The authorized fresh-session comparison reproduced thinking-only completion
  with max effort and a successful file-writing task with medium effort. Both
  used Messages; routing and accurate outcome classification alone did not
  resolve the generation failure.
- The subsequent raw-stream comparison was interrupted before the max response
  ended. It is not proof of which upstream component caused the failure. Later
  probes returned HTTP 404 and did not establish the original root cause.
- The user confirmed an upstream problem and that Opus 5.5 is no longer usable.
  Stopped further live probes and removed temporary instrumentation from the
  generated desktop bundle. No downgrade, replay, model replacement or server
  change was introduced. Existing conversations remain untouched.
- Validation: desktop typecheck, four session-menu checks, ten native-response
  recovery checks and four MC routing/key checks passed. Actual Electron
  clipboard interaction also passed with developer mode disabled. The sidebar
  fix is locally committed; no push or release was performed.

## 2026-09-30 — MC client-management and Fast (implementation candidate)

- Replaced Claude-name routing with published per-group modes/endpoints and
  exact native-model preference. Preserve unavailable saved group selections.
- Added Rust-owned session Fast settings and a shared main configuration entry;
  desktop/mobile native model panels synchronize next-turn preferences while
  active launches keep their actual settings. Removed renderer-only pending state.
- Added independent Task.fast and durable resume preference, shared final pi
  payload handling and relay revalidation. Missing resume bindings now require
  explicit user/model reselection, never silent replacement.
- Kept credentials in main and ordinary-provider routing unchanged. MC server
  changes, production calls, push and release are outside this task.
- Targeted checks: 35 desktop routing/mobile boundary tests, 318 agent-runtime
  tests, two Rust Fast persistence/configuration tests, workspace package builds
  and desktop/mobile typechecks pass. Candidate visual E2E is still pending.
- Full Rust suite: 647 passed, four failures in unchanged Windows path-normalization/fork assertions; this is not a fully green suite. Fixed a missing native reasoning-panel translation key found by i18n checks.
- Replaced obsolete renderer-staging tests with main configuration/launch snapshot tests; 29 composer/configuration checks and all 36 i18n checks pass. Updated the controlled mobile history scenario to use the current scroll-triggered pagination interaction.

### Fast acceptance: launch-boundary correction

The controlled Electron/mobile flow exposed that user and approved-plan launches
resolve their provider before creating a durable turn. Fast is now explicitly
requested at those launch sites; the immutable current configuration is captured
after the turn exists. Auxiliary launches remain off. Desktop typecheck and
build pass; the previously failing cross-device acceptance is being rerun.

### Child Fast visibility and acceptance coverage

Desktop delegation cards and mobile Task/group details now identify requested Fast
from accepted child metadata, never from parent preferences. The delegation
selector permits opted-in dual-mode models when the selected group declares text.
Controlled acceptance now exercises child tool continuation and parent/child Fast
isolation. Async toggle checks wait for the persisted result rather than assuming
a synchronous checkbox update.

### Controlled acceptance progress

Electron plus mobile-browser acceptance passed the complete shared-session flow,
including Fast next-turn requests, A-to-B child tool continuation and independent
parent/child settings. The native Android run reached the real Capacitor runtime;
its remaining setup blocker was the emulator keyboard handwriting tutorial, not
a model request. The Fast row now keeps its label, input and status compact.
Final native and restart coverage is recorded below once completed.

## 2026-09-30 — MC Fast completion and validation

This completion record supersedes the earlier pending acceptance notes.

- Browser/Electron candidate: fa89ddc3f66aa7edcfe90f7311e0e0a9a454f66f.
- Android candidate: daa92f6d3dfe57db49081381f6387569c4cea929. Later changes
  between these candidates only correct native acceptance interaction steps.
- Both candidates contain origin/main 920b12b8e053165d343a421b3cb8ee93c50a436a;
  a final fetch confirmed that base remains current.
- Actual Electron + mobile browser: 70 checks passed, no renderer/cleanup
  errors. Report: .artifacts/fast-mobile-final/report.json. Includes current/next
  Fast separation, queued requests, cross-model child tool continuation, parent
  independence, durable Fast, restart, approvals, images and narrow layouts.
- Actual PiMobileQA Android (emulator-5554): 21 checks passed, no WebView
  errors. Report: .artifacts/fast-android-5/report.json. Includes encrypted login,
  pairing, a real Fast HTTP request, native keyboard/Back, file picker, image
  generation/save/reference and process restart. Screenshots were reviewed.
- Final focused checks: 65 desktop contract/behavior checks, 318 runtime checks,
  six mobile transcript checks, two Rust Fast configuration/persistence checks
  and Rust formatting passed. Workspace package builds, desktop build, desktop/
  mobile typechecks, host build, runtime bundle and 36 i18n checks also passed.
- The full Rust run is NOT green: 647 passed and four failed in Windows path
  assertions for mcp_servers, sessions/fork_files, session fork pasted files and
  user_skills. Those failure paths were not changed here; a separate clean-base
  reproduction was not performed.
- During child acceptance the live Task event reached completed, while a raw
  Rust history read still held its initial running snapshot. Fast was correctly
  persisted in both. This general lifecycle discrepancy is recorded for a
  separate investigation, not claimed fixed by the Fast work.
- Capacitor sync temporarily rewrote dependency paths because local dependencies
  are junction-backed; that generated-only change was restored and is excluded
  from the task. No user files, emulator instances or worktrees were removed.
- No MC server changes, production/paid Fast calls, push or release. The tested
  APK is an isolated acceptance build, not a distribution artifact.

## 2026-09-30 - Fast selection reset and compact composer indicator

- Read-only diagnostics from the manual test profile recorded service_tier fast
  in two completed Responses requests. The main relay forwards the original
  request bytes and the account layer only injects authorization. No production
  or paid requests were initiated during this investigation; absence of an MC
  log badge is not proof that the client omitted the request field.
- Selecting a different model/group now defaults Fast to off on desktop and
  mobile, including Rust configuration calls that omit Fast. An explicit opt-in
  after selection can be saved atomically; unchanged selection/reasoning edits
  and active turns retain their request state. Canceling the mobile panel keeps
  the saved state. No per-model preference map or new persistence schema.
- Replaced the composer requested-Fast text with the existing icon library's
  solid lightning glyph, keeping localized tooltip/accessibility wording.
- Regression test failed on the original implementation and passes with the
  fix. All three Rust Fast tests, desktop/mobile typechecks, 36 i18n tests,
  i18n build, desktop build, fresh sidecar bundle, final host rebuild and Rust
  formatting check passed. The 16 targeted Node configuration/catalog/relay
  tests also passed.
- Controlled acceptance used actual Electron and the mobile browser with a
  local MC fixture: 79 checks passed with no renderer or cleanup errors. The
  flow changed A to B, observed Fast off in both clients and absent at the HTTP
  boundary, then manually enabled it and observed service_tier fast. Mobile
  staged reset, cancel/apply, parent/child independence, running/queued turns,
  restart and image behavior passed. Reviewed the desktop solid lightning,
  mobile reset panel and narrow Chinese/light model-panel screenshots.
- Task candidate: 46432fb310a668b39af49fa9b9eb00268e10dfae. Base main:
  920b12b8e053165d343a421b3cb8ee93c50a436a (included in candidate). Evidence:
  .artifacts/fast-reset-1790775408324/report.json and adjacent screenshots.
- Restarted the manual test instance with its existing isolated profile after
  user approval; verified the responsive PI-Desktop window and rebuilt host.
  No production requests, push or release. Native Android/APK validation was
  not repeated for this follow-up; mobile acceptance used the browser surface.

## 2026-09-30 - Upstream 0.15.10 integration

- Merge upstream main at dc91f141831d3ce8a7cc35bee762660d0cfc9156 into the
  completed MC/Fast baseline dd1f205628e088c3ca6730cf02c8847a28a6caba, with
  origin/main 920b12b8e053165d343a421b3cb8ee93c50a436a retained as fork base.
- Synchronize desktop, workspace, Rust and Android versions to 0.15.10.
  Main also includes post-release Pi 0.99.1, Live Voice, session Todos,
  browser tab ownership, input history, plugin slots and usage accounting.
- Preserve MC authorization, catalog-selected routing, group relay, independent
  child Fast, model-change Fast reset, solid indicator, mobile synchronization,
  image tasks and partial-response retention. Update image generation to the
  Pi unified Models API; keep MC reference images on the JSON relay path.
- Reconcile the native inline reasoning slider and Pi metadata with MC bindings.
  Fold queued mobile message IDs into the upstream v20 queue schema upgrade;
  both pre-upgrade and fresh/restarted queue behavior are covered.
- Validation so far: JavaScript/docs/mobile build, desktop typecheck, fresh
  sidecar bundle and host build pass. Runtime: 1195 tests; Rust: 703; selected
  desktop contracts: 138; shared: 1164 (source and compiled suites); i18n: 37;
  agent-host: 60; host-runtime: 106 with 3 skips; mobile: 16, all passing.
- Broad desktop suite was also attempted: platform-specific shell/signing,
  filesystem and fixture assertions remain under investigation; this is not
  a claim that the full cross-platform suite is green. Controlled Electron/
  mobile user-path acceptance is pending below. No production model requests.
- No push, release, test-profile replacement or user-file cleanup. Update and
  feedback ownership remain AR307/PI-Desktop.

- A final remote refresh found upstream d96382d74e0a9ae9497eecad54b7583f788b4159
  (Live Voice real-error display and failure logging). Integrated that follow-up
  before candidate acceptance; the latest stable version remains 0.15.10.

- Controlled Electron startup exposed missing bundle-relative __dirname after
  the native ESM runtime upgrade (window, launcher and backend resource paths).
  Set it once in the Main bundle output; preload remains sandboxed CJS. The
  failed isolated startup is recorded under .artifacts/upstream-mobile-candidate.
- Resolve the ESM directory through the existing Main define transform, not a
  chunk banner: electron-vite already emits its own shim in dependency chunks.
- Follow the native transcript disclosure in mobile acceptance: expand the
  completed turn process and child group before asserting visible child Fast.
  The controlled flow already verifies pairing, queueing, next-turn settings
  and independent child Fast; the full candidate run continues below.
- The full controlled desktop/mobile flow passed 79 checks. Image acceptance
  follows the model button rather than the newly preceding Fast row, and now
  isolates Electron renderer storage as well as host data. Recovery acceptance
  declares Messages in the MC catalog and uses a known native reasoning model;
  it no longer depends on the removed model-name routing override.
- Actual image-tool acceptance found a merge defect in host-local reverse RPC:
  upstream tools.execute now has no deadline, but the local bridge scheduled
  setTimeout(undefined), aborting asynchronous image tools immediately. Removed
  the obsolete transport timer, preserving explicit abort/disposal and each
  service execution budget. A controlled real-child regression test reproduced
  the failure before the fix; image acceptance will be rerun after rebuilding.
- Image recovery acceptance also exposed the new cached transcript projection
  classifying text-free image results as hidden process content. Align it with
  the existing image-card projection so stopped-download retry remains visible.
  Added the actual cancelled-URL result to the projection regression fixtures;
  the test failed before the one-line fix. Updated the image spec to Pi 0.99.1.

### Final upstream candidate validation

- Executable candidate: 2d48371da87ad6790e3904352f447782071b3fca. Final
  documentation-only commit does not change the tested executable tree.
- Fork base: 920b12b8e053165d343a421b3cb8ee93c50a436a; retained MC/Fast
  baseline: dd1f205628e088c3ca6730cf02c8847a28a6caba. Upstream main:
  d96382d74e0a9ae9497eecad54b7583f788b4159. Final fetch confirmed both
  remote main refs unchanged. No fork tags were overwritten.
- Workspace/Desktop/Rust/Android version: 0.15.10; Android versionCode: 2.
  The stable upstream release is v0.15.10; the integrated main includes
  subsequent changes. CHANGELOG.md records the user-visible update summary.
- Actual isolated Electron plus mobile Chromium: 79 checks, no renderer or
  cleanup errors. Evidence: .artifacts/upstream-mobile-delivery/report.json.
- Actual Electron image flow: 46 checks, no renderer or shutdown errors.
  Covers direct generation, all reference adapters, autonomous agent image
  selection, download-only retry, cancellation, account changes and restart.
  Evidence: .artifacts/upstream-images-verified/report.json.
- Actual Electron/mobile response recovery: 20 checks, no errors. Native
  Messages follows the declared catalog; max, partial output, bounded empty
  retries, explicit continuation, restart and Stop are preserved. Evidence:
  .artifacts/response-recovery-1790784508496/report.json.
- Reviewed desktop Fast, mobile narrow Chinese model selection and narrow
  light-theme image screenshots. All acceptance used local MC/HTTP fixtures;
  no production or paid requests, real voice-provider claims, or native Android
  device/APK validation are implied. The running user preview was not replaced.
- Final follow-up checks: host-runtime 107 passed / 3 skipped, transcript
  projection 40 passed, host-runtime/Desktop typechecks, rebuilt host-runtime,
  fresh sidecar bundle, Desktop build, release-doc alignment, agent-policy
  synchronization and git diff whitespace checks passed. Earlier full Rust
  (703), agent-runtime (1195), shared (1164), i18n (37), agent-host (60),
  mobile (16), selected Desktop (138) and Live Voice (14) checks also passed.
- The broad Desktop suite is not fully green: Windows-incompatible macOS/SSH
  fixtures, path assertions, plugin fixture resolution and other source checks
  were reported. No clean-base reproduction was performed for every remaining
  failure; do not describe the whole cross-platform suite as passing.
- All changes are committed locally on codex/upstream-01510. No push, release,
  primary-checkout modification, or user data cleanup was performed.


## 2026-10-01 - Consolidated local test preview

- Created codex/pi-integrated-test from current origin/main and integrated the
  complete committed MC/Fast, upstream 0.15.10 and Ultra task chain.
- Integration source: c41acccc4002ead0ed1050591db851e8e4faf8a6. Fork main:
  920b12b8e053165d343a421b3cb8ee93c50a436a. Version remains 0.15.10.
- No obsolete pre-rewrite branches were merged into the current architecture;
  no user changes, primary checkout, production profile or remote refs changed.
- The preview is rebuilt from this worktree, including runtime dist, bundled
  sidecar, Electron and Rust. Test profiles and artifacts remain Git-ignored.
- Final test results and local launch locations are recorded in
  docs/integrated-preview-validation.md. This is not a signed release.

- Consolidated preview verification completed: Electron/mobile-web 88 passed,
  no renderer/cleanup errors; desktop is running with an independent copy of
  the previous manual preview profile. Normal-origin Android APK is built and
  its native login screen is open in the existing PiMobileQA emulator.
- No production login, paid model call, push or release was performed.

## 2026-10-01 - Capability-derived Ultra summary

- Replaced the persistent Ultra warning with a selected-only summary on desktop
  and mobile: native maximum + Workflow + Subagent. Both clients reuse the
  existing highest-native-tier resolver; no family-name overrides or new wire
  parameters are added. Ordinary reasoning keeps the menu free of the hint.
- Added capability-label coverage and actual Electron/mobile keyboard, drag
  and selection/clear acceptance. Validation results are recorded below.

- Baseline actual Electron reproduction failed on the always-visible obsolete
  hint before the fix. Shared labels 4, i18n 37, mobile 17 and desktop reasoning
  checks 31 pass. Shared/i18n/runtime compilation, desktop/mobile typechecks
  and a rebuilt Electron/runtime bundle pass. Candidate visual checks follow.

- Final candidate cc98ac6ab4c1cf75c7ae7f82d9c33ff1f3b531ba passed 89 actual
  Electron/mobile-web checks, with no renderer or cleanup errors. Reviewed
  both selected-tier screenshots; ordinary selection hides the summary.
- Rebuilt the normal-origin Android preview APK. With user authorization,
  gracefully restarted the desktop from this branch using a preserved copy of
  the latest test profile. The visible window is ready; no model call was sent.


## 2026-10-01 - Visible subagent returns

- Added the runtime-owned ReturnToParent completion operation and shared result
  contract. Every settled run publishes one durable native tool receipt; the
  existing internal queue still delivers reports and wakes parent integration.
- Reused desktop tool disclosure and mobile details cards with terminal-status
  labels. Receipts stay visible outside generic process groups and expand to the
  actual returned report/model/channel. No fake user messages or extra LLM calls.
- Preserved Ultra handoff, independent worker cancellation, fast completion,
  resume and history restoration. Settled Task reports restore context while
  ReturnToParent receipts remain display-only provider-side.
- Added runtime, desktop projection, mobile replay and controlled Electron
  scenarios. Local validation evidence is recorded after candidate acceptance;
  no production MC, paid model call, user preview restart or release is included.

- Candidate Electron testing caught the outer turn-level process disclosure
  hiding a successful return. The canonical and cached projections now keep
  receipts in the visible response flow, while ordinary tools stay folded.
  Added an explicit projection regression and rerun the real user path.

### ReturnToParent validation

Candidate 80630e583 on origin/main 920b12b8e passed 374 runtime, 137 desktop,
15 mobile-transcript and 37 i18n tests, targeted TypeScript checks, desktop /
sidecar / mobile builds, style-token validation and 15 actual isolated Electron
checks. Dark/English and light/Chinese screenshots reviewed. Evidence is under
.artifacts/return-to-parent-final. No production call, Android-device acceptance,
user preview restart, push or release. See the subagent E2E README for boundaries.

## 2026-10-01 — Desktop and Android 0.15.11 release candidate

- Consolidates the committed MirrorCoding, Fast, mobile, Ultra, subagent control, asynchronous handoff, clipboard and ReturnToParent work.
- Synchronizes workspace version 0.15.11 and Android versionCode 3; ships localized release notes.
- Desktop Windows assets publish to AR307/PI-Desktop. Android APK publishes only to AR307/Mirrorcoding-APP; its source remains in this monorepo.
- Retains the existing Android signing identity for upgrade continuity. Final validation and publication evidence is recorded in docs/releases/0.15.11.md.

- Release preflight resolves inherited ADR id/index drift and supplies the four missing Chinese domain-spec mirrors; no runtime behavior changes.

- Updates stale clipboard, ReturnToParent disclosure and sidecar cancellation source contracts; corrects the import-page test boundary on Windows. Release checks retain their intended assertions.

- Release acceptance: 15 real Electron subagent checks and 89 desktop/mobile-browser checks passed; all three packaged Windows app variants boot. Android release APK is signed and non-debuggable, while native QA remains blocked by the existing emulator/ADB fault. User authorized immediate publication with that boundary documented.
# Release 0.16.2 (2026-10-07)

Prepare Windows x64 installer, portable EXE/ZIP and Android releases from the
tested account-sync alignment candidate. Synchronize workspace versions and
nine in-app changelog catalogs; increment Android versionCode to 6 while
preserving its application ID and existing signing identity. Desktop and mobile
publish to their separate AR307 repositories with their own update metadata.
See `docs/releases/0.16.2.md` for included changes and validation boundaries.
Final release builds and typechecks passed, along with five changelog and 22
mobile tests. The three Windows distributions started as 0.16.2; the signed
Android release APK covered versionCode 5 with versionCode 6 on PiMobileQA.
Captured native windows and the Android login screen were visually checked.

## 2026-10-12 - Upstream 0.18 integration candidate

- Integrate upstream through eec988c0f into the committed MirrorCoding 0.16.2
  release and approved drag-region fix, on codex/fork-upstream-sync-0180.
  Keep the main checkout and unrelated worktrees unchanged. Workspace version
  is 0.18.0 and Android versionCode is 7; this is not a published release.
- Adopt upstream pi 1.1.0, plugin-owned title/prompt enhancement, Jev provider,
  remote-project workflows and browser presentation-view lifecycle changes.
  Preserve MC catalog/authentication, Fast, Ultra, mobile account discovery,
  offline history, updates and runtime-owned ReturnToParent receipts.
- Use the upstream stop-subagents command end to end while retaining the
  fork's independent parent/worker lifetime and resumable stopped workers.
  Reasoning changes at the idle boundary must not dispose detached workers.
- Unify the upstream and fork v22 database histories in schema v24. Retain
  existing transcripts, mobile change revisions and tombstones while adding
  upstream title-source and composite session-index changes.
- Thirteen obsolete source/test files were removed only after authorized
  recoverable recycling of their copies. No user data was removed.
- Validation: package/desktop TypeScript, sidecar and full Electron JS builds,
  mobile web build, Rust host build, fmt, clippy, policy/dependency/patch/version
  checks and configured lint pass. Shared tests: 1256; runtime: 1395 passed,
  1 skipped; i18n: 39; mobile: 22; targeted desktop merge tests: 396.
- Controlled actual Electron acceptance covers browser capture during resize
  and maximize/fullscreen transitions, worker stop controls, cross-model
  delegation, Ultra handoff, ReturnToParent and reload. Fork subagent checks: 15;
  mobile account/offline/delta checks: 46, including 610 cached messages and
  desktop restart. Full desktop/mobile model, Fast, Ultra, approval and image
  journey: 89 checks, no renderer exceptions. No production MC or paid model
  request was used.
- Full suites are not entirely green: Rust reports 825 passed, 2 failed,
  1 ignored; both config-sync failures also reproduce on unchanged upstream.
  Initial full desktop run reports 3789 passed, 49 failed, 8 skipped. Integration
  regressions were corrected and targeted checks rerun; remaining Windows
  fixture/path assumptions are not all independently baseline-confirmed. The
  hidden S3 settings fixture times out on Windows, while the same fixture in a
  visible isolated Electron window passes. Do not claim full-suite success.
- Android native installation, macOS packaging, production MC, push, Release
  publication and restart of the user's desktop are outside this sync.

### Latest upstream increment

- Include upstream 1c1faccb23f465820f692d95330dd5482835a2a4 (PR #1570),
  which strips inline image/blob bytes from model-visible JSON tool-result
  text while retaining native image blocks and attachment metadata.
- This increment changes only the runtime, its regression tests and the runtime
  specification. The complete runtime suite now passes 1399 tests, with 1
  skipped. Rebuilt controlled worker/mobile acceptance follows this candidate.
- A final upstream refresh at 2026-10-12 09:34 +08:00 also includes
  d5fa57d167675cf08a614f1a6be3611cbb7d26bd (PR #1575). Remote-host registry
  mutations are serialized, and unreadable/newer files cannot be overwritten
  by a pairing operation. All 12 real-filesystem registry tests pass, including
  concurrent pairing and recovery from a corrupt file.

### Final synchronization cut

- Pin this request to upstream 93a9a828f896edc468ff15f74b9c2a93fedefd5b,
  fetched at 2026-10-12 10:16 +08:00. This also includes PR #1576 (our drag
  overflow fix), #1577 (long AskTool prompts), #1559 (relay model capacities)
  and #1574 (atomic voice-model downloads and stream-write error propagation).
  The drag implementation was already retained locally; no duplicate path
  or new native window workaround was introduced.
- Final full desktop run before these isolated increments: 3798 passed,
  47 failed, 8 skipped. Failures cover Windows/POSIX path or permission
  assumptions, macOS/SSH process fixtures, and the hidden S3 settings fixture.
  Not every failing test was independently checked on pristine upstream.
- Host-runtime 120 passed / 3 skipped, RACP 22, agent-host 60, Plugin SDK 382,
  Plugin DevKit 52, and voice-runtime 51 passed. The first voice test invocation
  hit an incomplete reused dependency tree; referencing the intact installed
  Vitest 3.2.7 fixed the environment without changing package versions.
- On executable candidate 866bfb58c20503bb4a37bd8c5849700c07c1f71b, actual
  Electron subagent 15, mobile interaction 89 and account-sync 46 checks passed
  with no renderer or cleanup errors. Screenshots were inspected. Browser
  capture timed out while other UI fixtures were active; its isolated rerun
  passed all resize/fullscreen/lifecycle assertions without source changes.
- The final upstream increments receive a rebuilt sidecar/Electron app and
  affected-model/download/AskTool/drag checks, followed by the same controlled
  fork user journeys. Those final results are recorded after candidate testing.

### Final candidate acceptance

- Tested executable commit: 384f43543f3a282831641f08bd3c2d55773c925d.
  Upstream base: 93a9a828f896edc468ff15f74b9c2a93fedefd5b. Both upstream/main
  and origin/main are ancestors, with both base checks passing.
- Rebuilt package JS, sidecar and full Electron JS application; desktop
  typecheck, policy, pi dependency/patch, release-version and style checks pass.
  The final increment passes 209 targeted desktop checks and 51 voice tests.
- Actual Electron AskTool scroll/select/skip/submit checks pass. The Windows
  native hit-test suite passes overflow, session switch-back, keyboard reorder,
  one-tab and no-tab states, retaining clickable controls and draggable blank
  headers. This is native hit-test evidence, not a claimed manual mouse drag.
- Browser capture passes 12 screenshot/raw-CDP resize cases, 4 native window
  transitions and 6 lifecycle cases on the final candidate. The serial final
  run completes without the earlier concurrent-window timeout.
- Final fork subagent 15, desktop/mobile interaction 89 and mobile account-sync
  46 checks pass with no renderer or cleanup errors. Dark/English and
  light/Chinese screenshots were inspected. All network/model boundaries are
  controlled local fixtures. Android native installation remains untested.
- The previously recorded full-suite failures remain disclosed; the final
  increment did not rerun unrelated Rust or the entire desktop suite. No
  artifacts, profiles or credentials are committed. This documentation-only
  completion commit leaves the tested executable source tree unchanged.

## Mobile history recovery and coordinated 0.18.0 release (2026-10-12)

- The installed older Windows host reproduces an expected-value JSON error
  on isolated synthetic history after a large transcript and tool-result
  rewrite. Its persistent layout identity of zero permits obsolete byte
  offsets. The integrated 0.18 host rejects that unsupported identity; a
  host delta regression now protects the mobile changes path. This does not
  establish the unique cause in the reporting user's unavailable history.
- Mobile applies each successfully committed delta page to its visible state
  before requesting another. A later read failure keeps those changes,
  buffered live events, live controls and the model catalog. A localized
  conversation-scoped notice offers technical details and an explicit
  history-only retry; it never resends a prompt or replaces the whole cache.
- Targeted checks pass: 22 mobile tests, mobile typecheck, five Rust session
  sync tests, Rust formatting, workspace JS packages, runtime bundle, full
  Electron production build and optimized Windows host build. Controlled
  Electron/browser account acceptance includes failed second-page recovery,
  retained live events, 610-row offline history and authorization changes.
- Initial actual PiMobileQA acceptance passed; the final committed candidate
  will be rerun after the last event-reconciliation adjustment. Installer,
  Portable ZIP/EXE and Android release acceptance and publication are recorded
  below once completed, not inferred from build success.
- Release scope is Windows and Android in their separate AR307 repositories.
  No new macOS/Linux binaries, production MC changes, paid requests, user
  profile operations or unrelated full-suite repairs are part of this fix.
  The upstream integration's previously recorded test failures remain open.

### Final package acceptance

- Executable candidate: 9dbd681498ebf45ed443a89f5705119ea1a388bb. Remote
  origin/main 920b12b8e053165d343a421b3cb8ee93c50a436a is an ancestor; the
  base check passes. Final actual PiMobileQA plus isolated Electron acceptance
  passes 55 checks with zero renderer or cleanup errors. Browser acceptance
  passed 53 checks before commit with the same executable source.
- Final Android error/recovery and Chinese/light offline-history screenshots
  were inspected. Release APK 0.18.0 (7) is non-debuggable, contains the
  production MC origin and no acceptance hooks, and retains the previous
  certificate. Android accepted an in-place upgrade from 0.16.2 (6), keeping
  the first installation time and application data directory; the updated
  login UI renders correctly. No production login was performed.
- All three Windows payloads (NSIS, ZIP and Portable EXE) were extracted and
  launched independently with isolated profiles. Each reports 0.18.0, has
  the correct distribution metadata, starts its bundled host and sidecar,
  renders the main window, reads settings through IPC and opens the seeded
  history. The large-history rewrite/delta reproduction passes using each
  packaged host. Screenshots were inspected; no renderer errors occurred.
  The installer wizard and Portable self-extractor were not themselves run.
- The first package smoke harness selected the hidden plugin launcher instead
  of the main window. Selecting the actual app shell fixed the test harness,
  without changing application code. A reused synthetic profile caused a
  duplicate fixture message ID; each run now uses a fresh isolated profile.
- Rust formatting check passes. This documentation-only release completion
  does not change the executable source validated above. No private profiles,
  signing keys or local artifact files are staged.

## 2026-10-14 - Storage directory migration repair

- Settings migration now creates a confirmed missing destination after checking separation from active storage. Missing first-install source ancestors are resolved without creating an unused source profile.
- Rust offline relocation preserves normalized project paths and project memory/instruction keys on Windows, so saved memory remains reachable after moving drives. Existing cold-copy, backup retention and unavailable-volume behavior remain unchanged.
- Added focused filesystem regressions and a native Electron Settings/preload/IPC/cold-bootstrap/reopened-Host scenario for first install and existing data. E2E retains screenshots and synthetic profiles and supports cross-drive source roots; it does not use user profiles or live providers.
- Implementation is isolated on fix/storage-directory-migration. Validation results are recorded in the task artifacts; no release or remote publication is included.
- Validation: 8 new filesystem regressions, 6 existing storage regressions and 1 Rust project-memory regression pass. Real Windows Electron cross-drive first-install/existing-profile runs restore conversation attachments, settings, browser state and project memory; richer Host migration also restores queued attachments, plugin locations and fixture credentials. Desktop build/typecheck, Host build, fmt, clippy, style and policy checks pass. Existing Windows POSIX-mode test and unrelated docs baseline checks remain failing; no full-suite pass is claimed.


## 2026-10-14 - Windows storage patch release 0.18.1

- Prepare a Windows-only update from published 0.18.0 with the storage migration fix, retaining newer desktop and mobile-history changes.
- Synchronize workspace versions and nine in-app changelog catalogs; Android delivery stays at 0.18.0.
- Reuse installed dependencies by link, build release-owned outputs, and isolate synthetic acceptance data. Final package evidence is recorded in docs/releases/0.18.1.md.


- Release acceptance: 8 filesystem, 5 changelog and 1 Rust regression passed; workspace TypeScript builds, Desktop typecheck, sidecar/Electron and optimized Host builds passed. Real D:-to-C: migration and all three generated Windows package payloads passed. Installer wrappers, user profiles and production provider calls were not exercised.

## 2026-10-14 - Physical-file storage migration follow-up

- A real 0.18.1 migration stopped during copying at a scratch-contained
  `resources/app.asar`; read-only inspection found a zero-byte destination for
  the intact archive. Electron's archive-aware filesystem interpreted it as a
  virtual directory. The same profile also contained a dangling dependency
  junction that the old target-following link classification could not copy.
- Use Electron `original-fs` throughout the storage filesystem service and
  externalize that builtin in the production bundle. User archives remain
  physical files. Read Windows link attributes in one PowerShell batch through
  JSON stdin, preserving dangling file/directory links without dereferencing
  targets. Copy errors now retain both paths and the underlying error.
- Add real-Electron archive/link/error regressions and extend the Settings to
  cold-restart to reopened-Host journey with archives and a dangling junction.
  Node-only harnesses explicitly map the Electron filesystem boundary to Node fs.
- Validation: 8 first-install/destination regressions pass; 5 real-Electron
  filesystem scenarios pass; the cross-drive Settings journey passes for first
  install and existing conversations, attachments, project memory and browser
  state. Desktop typecheck, production Main build, style/policy checks, targeted
  Biome lint and diff whitespace checks pass.
- Of 13 selected existing maintenance tests, 12 pass; the preferences test
  still asserts POSIX mode 0600 on Windows, which reports 0666. Synthetic test
  teardown was disabled locally to retain fixtures; cleanup/retry deletion
  suites were not run. No full-suite or installed-update acceptance is claimed.
- Source and failed destination of the user migration remain untouched. This
  is a local fix on `fix/storage-copy-enotdir`, based on released 0.18.1; no
  release version bump, push, user-profile retry, or new release is included.

## 2026-10-14 - Windows storage patch release 0.18.2

- Prepare the physical archive and dangling-link migration repair as a Windows-only update from published 0.18.1.
- Synchronize release versions and nine localized changelog catalogs; Android delivery remains at 0.18.0.
- Reuse provisioned dependencies and retain isolated synthetic acceptance profiles. Validation and publication scope are recorded in docs/releases/0.18.2.md.

- Release-candidate cross-drive acceptance exposed Windows junction targets with trailing separators created outside Electron. Recreated links drop that separator, causing a false verification failure. Normalize Windows absolute link targets before both creation and verification; a Node-created junction fixture reproduces the failure on the old code.
- Final executable candidate f0002104eb85cec75ac60652d6f3f2f04d336774 passed eight directory regressions, five changelog tests, six real-Electron filesystem scenarios and both cross-drive Settings migration journeys. Workspace TypeScript, Desktop typecheck, sidecar/Electron and optimized Host builds passed.
- All three final Windows package payloads launch as 0.18.2, serve Settings IPC and reopen seeded history without renderer errors. An additional packaged-entry D:-to-C: migration preserves history, attachments, archives, dangling junctions and original backups. Screenshots were inspected; the native picker and relaunch dispatch are scripted and the cold wrapper explicitly selects the packaged Host. Installer wrappers, real user profiles and production accounts were not tested or modified.
- Release evidence and remaining validation limits are documented in docs/releases/0.18.2.md. Final documentation does not change the executable source used to build the published packages.

## 2026-10-14 - Preserve the Windows installation lock during backup cleanup

- Reproduced the reported EBUSY unlink failure with a real Electron 43.6.0 single-instance lock in an isolated profile. The stable-anchor exclusion list retained Singleton files but omitted Windows lockfile.
- Exclude that root-level installation lock from backup cleanup and browser migration, without releasing the lock or suppressing other filesystem errors. Active roots, pointer persistence and cleanup confirmation behavior remain unchanged.
- Keep installation exclusions at the browser root so same-named nested user files and host data files are still copied. A regression caught the previously recursive exclusion and now verifies these files remain intact.
- Add a native lock regression and extend the real Settings/preload/IPC/cold-restart journey for retry after a partially completed backup cleanup. Verify the backup control disappears and current history, attachments and browser state remain readable. Synthetic profiles are retained; no real user data or backup is touched.
- Validation: ten focused filesystem tests, the real Windows lock regression, three native Settings journeys and six archive/link scenarios passed. Desktop typecheck, targeted lint, style and policy checks passed. The unchanged 0.18.2 Host and renderer assets are reused; relaunch dispatch is scripted and each startup phase is a separate Electron process. No installer build, real backup deletion, publication or full-suite pass is claimed.

### 0.20.2 integration validation follow-up

- Preserve the AR307 updater feed when importing upstream packaging resources.
- Interpret remote POSIX tool paths independently of the Windows Desktop path
  parser; traversal and sibling-prefix paths still require external admission.
- Align HTML preview and background-worker fixtures with the merged contracts;
  keep Windows permission/path assertions native and disable unused SSR watchers.
- Authorized-account image generation, reference attachments, mobile relay and
  native Android acceptance passed against controlled local provider fixtures.
- Production packaging and final-commit acceptance are recorded separately in
  docs/releases/0.20.2-validation.md; no production account or paid model is used.

## 2026-10-15 - Android 0.20.3: background notifications on vendor ROMs

- An OPPO-family phone received attention only after the app was reopened.
  Stock Android 15 with Doze delivered normally. The platform freezer
  reproduced the vendor symptoms, which places the cause in the vendor's
  background freezing rather than in the relay.
- The phone now detects late delivery with a clock offset measured per computer.
  It names each vendor's background switch and can request Android's battery
  exemption. Returning from a system dialog refreshes notification state.
- This is an Android-only release: workspace versions are 0.20.3, versionCode is
  9, and the signing identity is unchanged. The desktop stays at published
  0.20.2. See docs/releases/0.20.3.md for validation and publication.

## 2026-10-19 - Selected references and temporary side chats

- Add modular selection, reference-draft, and WorkPanel side-chat UI; keep
  Composer operations bound to the target session instead of global focus.
- Carry shared MessageQuote metadata through ordinary, queued, steered and
  edited prompts, transcript storage and unanswered-stop draft restoration.
- Host schema 26 owns unique temporary parent/child identities and excludes
  them from history/search/mobile. Runtime inherits effective context only in
  memory and persists only new child records; Electron recycles child files.
- Test real local-provider Electron paths, shared-directory writes/approval,
  concurrent main/side execution, stop/resend and lifecycle cleanup.
- Preserve child entry IDs and memory-only compaction when configuration
  recreates a runtime, so earlier referenced messages remain editable.
- Cancel all Host-tool permission waits on close, including Write/Edit;
  real Electron coverage verifies no pending write runs and delegates settle.
- Validate immediate steering, queued reference delivery, independent model
  and reasoning selection, and edit/regenerate after a completed Plan turn.
- Keep side tab/close controls reachable with a side-specific 360px minimum
  and narrow overlay; never persist temporary compression as the preferred width.
- Local acceptance passed with 1466 runtime tests, 71 AgentHost tests, 66
  Desktop tests, 941 Host tests and the real isolated Electron journey. See
  docs/selection-side-chat-validation.md for skipped coverage and baseline fmt drift.
- See docs/spec/04-ux/24-selected-references-and-temporary-side-chat.md for the
  feature contract and docs/adr/temporary-side-chat-runtime.md for ownership.
- Local implementation only: no push, merge, installer or server modification.

## 2026-10-15 - Android 0.20.4: in-app update fixes

- A phone that had downloaded and installed 0.20.2 was offered "Install update"
  for 0.20.3. That button reopened the stale 0.20.2 APK, because the updater
  treated any once-successful DownloadManager job as downloaded. Downloads now
  carry their APK URL and versionCode. They are discarded once installed,
  superseded, or written before this release.
- The login screen shows the update section again before sign-in.
- The native update E2E builds three consecutive QA APKs and covers both
  release cases. It failed on the pre-fix code and passes on the fix.
- Android-only release; the desktop stays at published 0.20.2. Phones holding a
  stale record need one manual install of 0.20.4. See docs/releases/0.20.4.md.


## 2026-10-19 - Combined selection and account preview

The selected-reference/side-chat preview now includes the committed account-benefits feature from f08901a5d. The preview had been built from origin/main without that separate feature branch, so authorization worked but the check-in/subscription controls were absent. Integration preserves both locale namespaces, session-scoped composer behavior and the existing independent test profile. No server implementation or grant changes are included; unavailable endpoints and missing permissions remain explicit.

## 2026-10-19 - Side-chat layout correction

Removed the side-only in-flow composer, forced two-row toolbar and model-label
overrides. The transcript mask had reserved the composer a second time, hiding
an extra composer-height strip above the input. Side chats now use the same
overlay dock, spacing and surface as main chat, with their own measured height.
Shared container rules keep signed-in quota/context/model/send controls separate
at narrow widths. Real Electron regressions cover expanded/narrow layouts and
multiline drafts; browser acceptance compares main/side controls at seven widths
in both themes. No session lifecycle, storage, permission or server changes.

## 2026-10-19 - Compact selected-text actions and annotations

SelectionActions now uses compact shared ghost buttons without an outer card.
MessageQuotes shares a borderless disclosure, numbered source tooltip, quote
rail and accessible close-icon action across main chat, side chat and sent
messages. Full source identities remain in structured references and tooltips.
The renderer-only update preserves drafts, sending and temporary-chat lifetime.
Real Electron coverage checks the appearance, keyboard/source/removal paths,
narrow panes and both themes; see docs/selection-side-chat-validation.md.

## 2026-10-21 - Desktop beta.5 upstream integration

Integrated upstream b73b6dfae97ec4daacb4cea000b0a7bbba7ea27d and Pi 1.3.0.
Preserved selected references, temporary side chat, account benefits, Claude
cache duration controls, and generated images outside collapsed process rows.
Retry cleanup now skips system deltas and removes only empty assistant tails,
preserving meaningful output and completed tools after compaction.
Windows packages are built locally; macOS arm64/x64 use the artifact-only
Actions lane. Android remains on its existing release. Validation and artifact
results are recorded in docs/releases/0.21.0-beta.5-validation.md.
## 2026-10-25 - Explicit Codex native history import

### Real-source recovery and import usability

- Stream compressed rollout segments, resolve physical base segments separately
  from logical threads, and scope imported message IDs per destination. These
  fix false missing-base/cycle reports and batch-import collisions between forks.
- Preserve dynamic tool results and activity as historical records. Explicit
  partial-context consent keeps usable native checkpoint messages; history-only
  remains available when source context is genuinely missing.
- Keep list rows readable, collapse optional directory controls and raw warnings,
  expose localized recovery actions, batch confirmation and current-item progress,
  and clear completed selections without losing pending choices.
- Authorized real-source acceptance imported six conversations into isolated
  storage, verified restart/duplicates, and exercised the full Electron wizard.
  Two real imports also continued through a controlled loopback provider with
  two new sandbox-directory tool actions and no historical replay or paid calls.
  Private records and screenshots remain untracked; see validation documentation.

### Project-search correction

- Resolve Codex's saved local-host legacy project IDs to current SQLite project
  IDs before listing and filtering; do not merge projects by display name.
- Prefer current nonempty conversation names so searches match the Codex sidebar.
- Add a failing-then-passing Host scan/filter/import regression and an Electron
  project-menu/search journey with migrated source metadata. Source files and
  credentials are not modified or copied.

- Add a modular Rust source catalog, paginated/segmented history reader, visible
  transcript projection, effective-context recovery, attachment import and
  project-root binding. Native checkpoints allow PI continuation without old
  tool execution, source credentials or copied project code.
- Add a typed thin Main bridge and one shared Renderer wizard, with the pinned
  Sidebar card, three-way dismissal and persistent Project archive entry.
- Preserve source identity and working directories, skip duplicate imports,
  require confirmation for history-only recovery, and isolate cancellation
  by batch identity. Missing directories block continuation until rebound.
- Acceptance uses synthetic Host SQLite/JSONL fixtures, production Sidebar in
  isolated Electron, and a real sidecar plus controlled endpoint with actual
  tools and restart. See docs/testing/codex-import-validation.md for boundaries.
- No push, merge, release, server change or real user-profile modification.

## 2026-10-25 - Integrated desktop 0.21.0 release candidate

- Integrate the completed Codex import and wallet changes with the maintained
  selection/side-chat, account, cache, image and interrupted-stream recovery line.
- Merge upstream main at 7a95fd08a, preserving tool identity normalization,
  request output caps, safe provider abort classification and session task docks.
- Preserve per-session steering, quoted text around inline visualizations, Claude
  cache controls and independent temporary-session tool cancellation.
- Recycle the superseded BackgroundTasksBar only in this release worktree after
  explicit user approval. Source worktrees and the existing upstream PR remain intact.
- Align workspace package metadata with 0.21.0; no Android APK is built or published.
  MirrorCoding server code and production profiles are unchanged.
- Record exact candidate validation and publication results in the release report;
  earlier feature-test results are not presented as current integration evidence.
- Resolve the File Manager theme fixture's Electron binary only after its
  display precondition. Run the real light/dark user path in the existing
  virtual-display CI lane and retain isolated fixture evidence for diagnosis.
- Exclude the independent October 11 outbox and October 13-14 RPC recovery
  branches from this release, as confirmed by the user on October 25.

## 2026-10-28 - Ultra native effort

- Ultra prefers xhigh when the selected model supports it, while other models
  retain their highest declared native tier and authorized explicit worker
  overrides remain intact.
- Normalize app-only ultra effort aliases to xhigh at the pi-ai adapter
  boundary without changing saved model metadata.
- Verify parent and worker Responses API configuration updates over local HTTP,
  including turning Ultra off/on and an imported alias mapping. See
  docs/spec/03-runtime/ultra-collaboration.md.

## 2026-11-22 - Upstream main integration

- Integrate upstream main `e89051fc7` (0.24.0-beta.1, Pi 1.5.2) with the
  maintained MirrorCoding, Gemini, Ultra, mobile, quoted-reference and side-chat
  features. Keep region capture and right-click selection dismissal.
- Converge released fork schema 30 before upstream schema 34 migrations. Preserve
  conversation history, quoted queue entries and mobile revisions across restart;
  initialize the missing elapsed-time and explicit Goal columns.
- Keep upstream output-limit annotations and truncated-tool recovery while
  retaining transport recovery, partial text and completed-tool evidence.
- Preserve the fork's Windows-only release lane and upstream native-platform
  matrix. Validate merged configuration staging and queued Goal startup.
- Recycle only the user-approved upstream removal list. Reuse compatible build
  caches; isolate validation profiles and local provider fixtures. No running
  client, real account or server is changed.
- Update isolated user-path fixtures to dismiss the new startup guide through
  its visible Skip control and cover upstream dual text/image eligibility.
- Apply the approved Screenshot labels and prepare the Windows prerelease as
  `0.24.0-beta.1.mc.1`. Establish the actual native maximize state before the
  screenshot journey checks restore and the narrow side-chat toolbar.
- Seed the Official Enhancements title preference in request-sensitive test
  profiles instead of the removed core title setting. Keep metadata completions
  separate from side-chat, capture, cache and recovery acceptance.
- Route cache and side-chat acceptance through the upstream settings dialog's
  close action; the removed full-page Back action is no longer a test target.
- Select models through the upstream menu's direct search field during cache
  acceptance, and wait for the completed search reset before checking controls.
- Validate region capture, side-chat, cache controls and eight recovery scenarios
  in isolated Electron. Verify the NSIS payload with 800 fixture sessions and the
  portable launcher through an actual local-provider chat. Record Windows-only
  qualification and the disabled hosted CI in the prerelease validation report.

## 2026-12-10 - Upstream integration and model group status

- Integrate upstream main `a56209864` (0.25.0-beta.3, Pi 1.8.0) while retaining
  MirrorCoding routes, Gemini replay, Ultra, mobile sync, side chats and capture.
- Reopen the chosen model's group page and keep reasoning, Ultra, Fast and
  Claude cache duration together. Show group metrics above 60 compact bars.
- Preserve independent delegate lifetimes through upstream permission and
  history refactors. Carry group routing, quoted queue entries, sync revisions
  and paginated content limits through the new shared boundaries.
- Verify production group status through Pi OAuth: HTTP 200, all ten catalog
  groups matched, 60 minute slots each and a 120-minute cache window.
- Prepare `0.25.0-beta.3.mc.1` for the user-approved stable channel with Windows
  x64 and unsigned macOS arm64/x64 packages. Record final checks and publication
  evidence in the release validation report.
- Wait for the cancellation fixture's actual startup marker under parallel
  Windows tests; a cold PowerShell startup may exceed the old one-second window.
- Adapt user-path fixtures to the upstream font assets, plugin view warmup and
  update cards. Preserve independent delegates in status assertions and close
  Vite watchers owned by short-lived settings tests.
- Align acceptance with the fork's ten recent sessions, reply-font token and
  draft model selection. Assert rejected project-folder access by its observable
  host action, and keep frame-dependent Electron fixtures visible on Windows.
- Count only Desktop sessions when checking screenshot ownership so native Pi
  discovery does not change the isolated profile's session baseline.
- Dismiss startup overlays after every isolated cache-test restart and reload.
- Preserve independent workers in the upstream parent-stop settlement path;
  parent Stop settles only its own turn, while TaskStop/disposal cancel workers.
  Reuse the Electron shell fixture for Node-driven mode and Goal acceptance.
- Apply the same shell boundary to background-completion process acceptance.
- Align the real-loop parent-stop tests with independent workers in both parent
  phases, including follow-up admission and explicit disposal cancellation.
- Remove the stale duplicate File Manager theme CI step; the existing package
  command runs its renamed `.e2e.mjs` user-path suite.
- Build Apple Silicon packages on the current standard macOS 26 ARM runner.
  Manual packaging can select one architecture to reuse completed release
  artifacts when the other architecture lacks runner capacity.
- Give the extension OAuth fixture an explicit restorable model binding and
  select its actual main renderer instead of a warmed plugin surface.
