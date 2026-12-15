# Android companion and scoped desktop sync

The Android app uses the same MC account as desktop and a one-use pairing code
to access explicitly shared computers, projects or sessions. Account pairing
discovers every computer that has opted into account sharing. Project shares
include new sessions as they join that project; a session share never expands
to siblings. Live operations require an online desktop. Cached history is
readable offline; desktop remains the authority for history and execution.

Desktop context menus expose Sync to mobile; account settings expose a manager
for pending codes and paired grants. Users can cancel/regenerate codes and
revoke devices. Restart and mobile token refresh preserve shares. Account changes
disconnect peers. Explicit mobile logout clears local credentials and the saved
device registration; a later password login registers and pairs again. Account
grant management on desktop can revoke old registrations' shares without allowing a new
mobile device to use them.

Device creation sends only kind/name. MC returns the installation ID and a
one-time secret; desktop keeps both in encrypted main-process storage and Android
keeps both in secure credential storage. Restarts and token rotation reuse that
identity. Desktop reauthorization supplies both fields once for the new
authorization; catalog/grant refreshes never register again. A missing secret
requires explicit sign-out and pairing again, not a guessed client device ID.
Explicit desktop logout also clears its encrypted installation credentials and
local share scopes after account revocation. Reauthorization without logout
retains the installation identity and its scopes.

Mobile login first reads MC's encryption policy and uses RSA-OAEP-256 when enabled.
Account/sync HTTP 429 and 503 preserve credentials and honor Retry-After, including
responses with no JSON body. Pairing stops when connection initialization fails.
Both interfaces show actionable account/service errors and the supplied retry
time. Authentication cooldown is independent of model request retries.

Mobile offers login, verification challenges, pairing, shared project/session
navigation, history paging, streamed text/thinking/tools, pending plans, image
cards, approvals, question answering, send and stop. It can update the current
shared session's Agent/Plan/Goal/Image mode, model/group, reasoning level and
declared image parameters. Permission settings remain desktop-owned. Direct
images use ImageService. Unsupported source capabilities remain read-only. No
new project/session creation, provider management, terminal or file browser is
offered by the mobile profile.

The app has three tabs: Sessions, Activity and Me. Sessions lists shared work
with search, a computer filter, a Needs you section (pending approvals, plans and
questions) and Recent work; filtering to one computer groups its sessions by
project and offers archived entries. Activity is the attention inbox described
below. Me holds the account, computers with their localized grants, pairing and
revocation, notification and background-connection settings, appearance,
language, Android updates and sign-out.

Session rows reserve space for the action state and timestamp, truncating
long context before those fields. The selected title connects the row to
the reading header. Returning preserves the search, computer and list position.
Focusing the reply field folds the current review without answering it or
discarding input. The next request can expand independently. The transcript
tracks keyboard and content size changes at the live tail, but not when the
reader has scrolled away. Reduced motion makes navigation and return-to-latest
immediate; sheets still track a manual drag.

A conversation opens over the tabs and hides the tab bar. Its header shows the
session, desktop and connection state without an extra online banner. Mode and
model controls open accessible bottom sheets; pairing uses the same sheet
surface, while destructive confirmation uses a centered dialog. Android Back
closes the innermost surface, then the conversation, then returns to Sessions
before minimizing the app. Screen changes use directional View Transitions when
the WebView supports them and plain enter animations otherwise. Sheets preserve
unsaved choices while transcript snapshots continue to stream, and respect
reduced-motion and safe-area settings. Network failures are shown as offline
state, not repeated error toasts.

Attachments are transferred in chunks and resolved to desktop-owned session
references before submission. History downloads resolve only attachments of an
authorized session. Ordinary files cannot serve as image-generation references.
Images can be saved/shared through Android. Pending image download retries do
not generate another image.

Chat sends use the existing task queue. A mobile UUID is retained as the queued
turn's user message identity and the persisted user row ID, including after a
desktop restart. Direct image generation rejects a busy session and retains the
draft. Both surfaces show the same persisted messages. The phone Stop button
uses `turn/interrupt` to abort active runtime work or image generation;
`turn/stop` retains RACP's cooperative stop behavior.
An approval can be resolved once; stale decisions report the resolved state.
Plan/Goal approvals belong to the session and remain visible after the planning
turn ends. Snapshots restore still-pending proposals from Rust when a phone
reconnects or AgentHost is recreated while Rust remains available, retaining
their host expiry and using the existing plan resolution flow. A full desktop
restart preserves the existing Rust behavior: pending proposals become
interrupted and cannot be approved as if they were still pending.
Mobile backgrounding may suspend its connection. Foreground/reconnect restores
live state and events. Lost send acknowledgements are reconciled through
`message/status` (`running`, `queued`, `persisted`, or `unknown`); uncertain sends
are not replayed automatically. Revoking
access closes mobile streams without stopping an existing desktop task.

The phone stores account-scoped computer/project/session indexes and every loaded
message in IndexedDB. It displays cached directories and a local message page
before refreshing online. Earlier pages load locally before requesting missing
history. Downloaded attachments and expanded message content remain available
offline. There is no 500-row cap and no offline command queue.

Rust schema 22 owns a durable per-session sync revision and change index for
upserts/deletions. Cached sessions attach with light live state, fetch paged
`session/changes` since the saved revision, then merge subscribed events.
A desktop restart or expired live cursor never clears local history. Snapshot
and history pages carry the revision captured with that page. An older history
page does not advance the global sync position; only applied change batches do.
Message batches and positions are committed together. Cache failures are visible
and do not silently re-download all history. Confirmed authorization loss and
explicit logout clear the affected account/computer/session data.

Account pairing is independent of a computer. The desktop must explicitly enable
account sharing before the account grant permits its content. New opted-in
computers appear automatically; other phones still pair separately. Directories
include empty projects, archived entries and ungrouped conversations. Project IDs
and identical paths remain separated by computer. The mobile app holds one relay
per accessible computer, subscribes only to directory metadata outside the active
conversation, and refreshes account discovery on notifications/foreground.

Account-sharing changes remain visibly pending until MC acknowledges them.
Transient publication failures retry through the existing desktop sync timer,
respecting `Retry-After`; permanent request errors require correction. Account
pairing is unavailable while publication is pending. The saved local choice
continues to control desktop access, including an immediate local opt-out.

Authorized offline computers remain in the directory with their cached history.
Discovery and reopening cached work do not request relay tickets for a computer
declared offline. `DESKTOP_OFFLINE` closes its relay without a global error or a
reconnect loop; later online discovery reconnects it. `GRANT_REVOKED` closes the
old relay and refreshes grants/devices before requesting another ticket. A
remaining project/session grant retains only its own cached content and can
reconnect, without widening access or stopping desktop work. Account/discovery
notifications received during a refresh trigger a follow-up refresh.

Pairing failures identify wrong accounts, invalid/used/expired codes and revoked
sharing in English and Chinese. The pairing sheet keeps the code beside its
error, the login and unrelated grants. Desktop sharing errors preserve the MC
error code for an actionable explanation instead of a generic connection error.


Process ownership remains renderer/preload/main/Rust+Node. MC owns native login,
device identity, pairings and online relay only. The runtime exposes an allowed
operation subset, never raw IPC, a terminal or unrestricted filesystem access.
MC credentials never enter mobile transcript state or desktop Node sidecar.

`session/list` optionally filters to one grant. Enriched session snapshots include
the actual provider/model/group, task mode, image configuration, pending plans,
current image jobs, bounded queued-prompt previews and compaction marks. They
distinguish the running task's captured selection
when known from the persisted next-turn selection and preserve separate chat and
image choices. `session/modelCatalog` exposes only selectable display/capability
metadata, and the phone refreshes it only on open, after `session/configure`,
and on a `configurationChanged` activity push. `session/configure` validates an
atomic provider/model choice and
updates only the authorized session. Mobile responds to image progress and
desktop configuration changes through ephemeral `turn.activity` events, then
reads the current live state. History pages use bounded Rust queries. Each command,
subscription and outbound event rechecks current project/session membership.

`connection/initialize` advertises `sessionState`, `itemContent` and
`sessionActivity`. This mobile client requires the current
light-state/durable-change contract; a missing state response is a protocol
error, not a reason to replace cached history.

`session/state` returns the snapshot minus its transcript page (session
description, active/queued turns, pending approvals/inputs, plans, image jobs,
queued-prompt previews, compaction marks, cursor, revision). The phone uses it
for every live-state refresh so a running conversation no longer re-downloads
its transcript per event. `session/attach` with `includeSnapshot: false`
returns that state in place of the snapshot for cursor-resuming clients.

Transcript reads on the mobile profile apply a per-field presentation cap
(`MOBILE_ITEM_CONTENT_LIMIT`, 64 KiB — the desktop renderer's window), so one
oversized message can no longer burst the relay frame limit and make a long
session unopenable. host-core marks a capped field by appending its display
truncation marker. Whole items and pages are also bounded so many individually
small tool blocks cannot exceed the relay frame. Omitted older rows remain
available through backward paging. The phone shows the full content on demand through
`session/item`, which streams the complete item JSON in relay-safe chunks like
`attachment/read`. The uncapped transcript remains desktop-owned.

Queue management uses the shared turn vocabulary: `turn/cancel` removes a
queued turn and `turn/prioritize` is "send now" — the promoted prompt joins the
running turn when the runtime supports steering (ADR 0265). The transcript
groups delegate-produced rows by their `parentToolCallId` into collapsible
subagent cards and renders compaction dividers from the projected marks.

Chat model and reasoning changes may be saved while a task is active and apply
to the next admitted turn; the active turn and its tool continuations keep their
captured launch configuration. Mode changes wait until the task and pending
approval are idle. Chat and image selections are remembered independently.
MirrorCoding uses model then group with real billing metadata; other configured
desktop providers remain source-distinguishable. Image parameters are limited to
the selected model's declared sizes, ratios, qualities and count.

See [MC API handoff](../../mirrorcoding-mobile-sync-requirements.md) and
[architecture decision](../../adr/mobile-companion-relay.md). Local fixture
acceptance is distinct from MC-team service acceptance and production deployment.

## Session Fast (2026-09-30)

The same configuration also carries session-local `ultra` independently of
Fast. Current snapshots show effective native reasoning; next/chat selections
retain the preference. Child cards show accepted model/group/native level, and
changing model/group resets Ultra. See [Ultra collaboration](ultra-collaboration.md).

The existing model sheet stages Fast with model/group/reasoning and applies one
session/configure write. Catalog choices expose fastAvailable and an unavailable
reason. Session configuration includes Fast in current, next and remembered chat
selections; current is captured at desktop launch, not from next-turn settings.
Image mode sends no Fast, and returning to chat restores its saved choice.
Running chat edits affect the next turn only; image and auxiliary requests do not
inherit it. MC transports these existing RACP payloads without new server state.


## Phone approvals and reply (2026-12-15)

The permission chip changes only the selected writable session via
`session/configure`: `ask`, `accept-edits`, or `auto`. A permission-only
request preserves task mode and model selection. The host owns persistence
and the phone renders its response. A pending request still needs a decision.
Paired owners may select `allow-session` for a tool. The scope is the
current session; Plan/Goal approvals use the selected permission mode.
The multiline composer treats Enter as a newline. Send explicitly submits
the draft and attachments; failed sends retain the draft.

## Session attention notifications

The phone opts in with `directory/subscribe { activity: true }`. The desktop then
sends `mobile.sessionActivity` for each shared session whose row changes: the
refreshed `MobileSession` (including `attentionCounts` of pending approvals and
questions) and, when the user should know, one `MobileAttention`:

- `approval`: a tool permission or a Plan/Goal proposal awaits a decision;
- `input`: a question awaits an answer;
- `completed` or `failed`: a top-level task or direct image job ended; a
  completion is not sent while an approval or question is still pending;
- `resolved`: the last pending request was answered on any device.

Delegate turns are not reported. Titles and previews are capped at 160
characters. Every frame rechecks the peer's current scope, so unshared sessions
never reach the phone and revocation stops delivery immediately. Updates for one
session are coalesced for 250 ms. Phones that do not opt in, and desktops that
do not advertise `sessionActivity`, keep the previous directory behavior.

The phone deduplicates attentions by id and keeps an account-scoped inbox in
IndexedDB, cleared by logout and revocation like cached history. While the user
is reading that conversation, the item is only marked read. While the app is
visible elsewhere, an in-app toast and the Activity badge show it. In the
background, Android shows one notification per session: approvals and questions
in the "Needs your action" channel, outcomes in "Task results". Opening the
session or a `resolved` attention removes it. The keep-alive service's ongoing
notification uses the silent "Background connection" channel. Notification text is localized on the phone and
the lock screen shows only a generic public version. Each notification kind can
be turned off in Me.

Android delivery depends on a live app process. In the background a foreground
service keeps the relay connected: Smart (default) while any task on an online
computer runs, queues, waits for the user or generates images, plus two minutes;
Always while signed in with a shared computer; or Off. It never runs while
notifications are turned off. The service starts only when the app leaves the
foreground and stops when it returns. With Firebase configured, Android
can receive a data-only notification while the relay is disconnected. The
desktop publishes only routing and attention metadata to authorized devices.
The app binds its FCM token after notification consent; the native receiver
checks the device and enabled category, and uses the live notification tag
and event ID to avoid duplicates. Android force-stop suspends delivery. See
[architecture decision](../../adr/mobile-attention-push.md).

Several Android vendors freeze background apps despite a foreground service
until the user allows background activity: ColorOS (OPPO, OnePlus, realme),
OriginOS (vivo, iQOO), HyperOS (Xiaomi, Redmi, POCO) and EMUI/MagicOS
(Huawei, Honor). A frozen app keeps its socket open, so its attention arrives
only when it is opened again. To detect this, the phone measures each
computer's clock offset with `connection/ping` after subscribing. It records a
held-back delivery when an attention reaches it 90 s or more after the event,
on the phone's clock, and the event occurred after the app left the
foreground with keep-alive running. The attention must be handled either while
the app is still hidden or within 20 s of its return. Sessions and Activity then show a notice
naming the vendor's switch, with Android's battery exemption request (while
the app is still optimized) and app settings. On vendors known to freeze,
Activity shows that guidance once up front. Each notice stays until the user
dismisses it, and a later held-back delivery shows the notice again. Returning
to the app, including from a system dialog over it, re-reads notification
permission and battery state.

## History-read failures

A failed durable delta page does not discard already applied pages or buffered
live events. Each successfully committed page updates the visible transcript
before requesting the next page; a later failure cannot let a stale UI overwrite
the committed cache. Live controls and the model catalog remain available after
a cached attach whose history read fails. A session-scoped notice retains the
technical error and offers a read-only retry, without sending another prompt,
clearing history or downloading a replacement snapshot. Successful reconciliation
clears that notice; changing session does not carry it to another conversation.

The Windows host must reject persistent transcript offsets with unsupported
file identity. Mobile cannot repair desktop-owned offsets: paired older desktop
versions exhibiting JSON errors after transcript rewrites must also be updated.

## Android application updates

The Me tab shows the installed Android version, manual update check,
release notes and native download/install actions. Before sign-in, the login
screen shows the same update section.
Startup/foreground checks run at most daily; failures affect only updates.
`AR307/Mirrorcoding-APP` is the sole release source. Build metadata generates
`mobile-update.json` alongside the APK. DownloadManager keeps tasks across
process restarts; explicit installation uses FileProvider and Android's system
installer with the unknown-source permission flow. A download belongs to the
update it was started for: its APK URL and versionCode are stored with the job.
The app discards the job and its file, without offering installation, in
three cases: once that version or a later one is installed, when the offered
update names another APK, or when the job predates this record. Starting a
download replaces any earlier one, and installation opens only the APK
downloaded for the offered update. Application ID/signing stay
the same and `versionCode` increases. No silent installation or web-resource hot
update is supported. The first updater APK is installed manually.
