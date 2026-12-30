# Changelog

## 0.26.0-beta.1.mc.1

- Search the current conversation and quote local chats across projects.
- Adjust the context limit in the composer and choose skills, MCP servers
  and plugins per custom subagent.
- Improve compaction, queued messages and scrolling during long tasks.
- Retain MirrorCoding groups, manual check-in, offline dictation, area
  screenshots and phone sync.

## Unreleased

- With an empty composer, Alt+Enter (Option+Enter on macOS) sends the first
  ordinary queued message, even right after Enter while it is still saving.
  During context compaction, priority messages wait for the checkpoint to finish.
- Keep sidebar plugin pages escapable when the sidebar is collapsed: leave
  the shell controls clear and provide a Close action in the page header (#3279).
- The composer keeps the caret in view: drafts past the seven-line cap now
  scroll instead of clipping, and the cursor never lands outside the visible
  input area (#3231).
- Fixed plugin agent runs stopping on correctable tool errors, losing track of
  queued follow-ups, or reporting a settled answer as cancelled during save.
  Runs now report sanitized failures and bound retries for safe model requests.

- Each session can now run up to 64 subagents at once, up from 10.
- Configure skills, MCP servers and plugins separately for a custom
  subagent. Search and select sources across pages without changing builtins.
- Paste a conversation link or send a standalone conversation UUID in the
  desktop Composer to quote a bounded excerpt from another local project
  without a second confirmation (#3218).
- Press Cmd+F (Ctrl+F on Windows and Linux) to find text in the current
  conversation. Use Enter or Shift+Enter to move between matching messages.
- In Settings → Models, find AI services by name, account label, base URL,
  or configured model ID (#3204).

- Plugins can run bounded background agent tasks with your models after you
  grant the new `agent.run` permission. Runs use only the supplied context,
  have no tools by default, and leave no chat history unless the plugin opts
  in and has permission to save a temporary chat (#3117).
- Plugins can start runs without waiting, listen for progress, and stop,
  pause, resume, or send user text to their own runs. Separate permissions
  cover project access, registered tools, delegation events, and persistent
  plugin sessions. Showing those sessions in chats requires session import
  permission (#3195).

- Alt+Enter now sends the current draft ahead of waiting prompts even while
  only background work remains. Empty shortcuts leave the queue alone. Send
  now and corrections share a two-second pause after the last input and show
  one waiting hint without combining the individual messages.

- Drag a model's context size in the Composer to limit its window without
  changing its configured maximum. New sessions remember the limit, and
  running turns pick it up at the next model request. Double-click to reset
  (#3124).

- Reading busy background logs no longer holds up session operations. Output
  updates reuse existing conversation history and keep the final task result
  visible if a late progress event arrives (#3155).

- The 0.25.2 release guide covers Plan and Goal, conversation search, experts,
  model context limits and scheduled reports in five cards. Replay it from
  Settings → About. Opening the beta preview does not dismiss the stable guide.

- Steering and Send now wait for running tools instead of stopping them.
  Pending calls can be skipped before dispatch, and the conversation shows
  what an accepted follow-up is waiting for (#3153, #3154).

- Background replies now stay after your follow-ups and context checkpoints.
  Earlier tools keep their results, and the request shows one usage total
  across automatic continuations (#3151, #3152).

- Scrolling up with the mouse wheel no longer snaps back to the latest message
  when the window is briefly busy, in conversations and in subagent panels
  (#3132).
- Long tasks no longer stop after eight automatic follow-ups. Subagent reports
  distinguish partial work from failure diagnostics. After three identical
  failures on one delegation chain, Desktop asks before retrying it (#3074).
- Long tasks no longer get stuck compacting. Each context checkpoint is now
  rewritten as a short handoff instead of growing from the previous one, so
  compaction stays fast and comes no more often than the work needs. A summary
  cut off at the output limit is asked for once more instead of being saved,
  and a checkpoint is only kept when it actually makes the context smaller.
  When the context refills right after every compaction, or compaction keeps
  failing, automatic compaction pauses with a message; run `/compact` to retry
  (#3099).
- Automatic background Bash and subagent continuations now reach the model as
  framed untrusted tool data on Anthropic Messages providers with thinking
  enabled, instead of a fabricated unsigned tool call that strict endpoints
  rejected and that kept poisoning later turns (#3102).
- LAN WebUI conversations now show a session context card from the right side
  of the bar: the branch, the files the session changed and the todo
  checklist. It fits phones as a full-width drop-down and tablets and desktop
  windows as a compact floating card, reads context only while open and never
  exposes local paths.
- LAN WebUI conversations can now choose the reasoning level. Tap the chip
  beside the model to pick from the levels the current model accepts; the new
  conversation page offers the same choice. The level applies to the next turn
  on both the phone and Desktop.
- In the built-in Browser, a page-managed login popup opened with window
  features gets a real window handle in the same browser session, so sign-in
  flows such as Figma's Google login complete and can close the popup. The
  popup stays sandboxed and can only navigate to HTTP(S) pages. It appears only
  for a visible browser page, one at a time, after a trusted user click or
  key press; it hides with the panel and closes when the page navigates or the
  tab closes (#3046).
- Agent behavior settings now let you retry specific provider errors by HTTP
  status or message. For example, a shared gateway can retry a credit error
  without retrying every invalid API key. No rules are enabled by default.
  Thanks to @czxieddan for the proposal and initial implementation (#3066, #3067).
- Windows can now use SSH password authentication with a compatible OpenSSH
  client. Remote project creation distinguishes denied or missing directories
  from connection failures, including paths entered by hand.
- Public WebUI is now available separately under Settings → System. Set a
  password and point a same-machine HTTPS reverse proxy at the displayed
  upstream. No fixed domain or IP is required. The LAN port keeps its direct
  address and pairing checks and explains rejected proxy requests (#3022).
- In the built-in Browser, choose **Select an element** and click an
  element to attach its HTML to the current draft. Review or remove the
  file before sending. Press Escape to cancel selection.
- Trusted plugins can freeze their own system instructions per session, mode
  and context window. Restoring a session reuses the authorized sections
  without freezing Desktop rules or other plugins' dynamic hooks.
- Official Enhancements can include a bounded user/project memory overview
  when AI recall is enabled. The overview stays fixed across turns and restarts
  until the next context checkpoint. Recall reads current facts, including in
  background conversations. AI writes remain a separate opt-in.
- File Manager's Session artifacts view groups saved versions by file or
  user turn, independently of Git. Compare retained text, reveal the original
  or save a new copy, including in conversations without a project.
- Local Bash commands in a session turn now receive a per-execution
  `PI_OUTPUT_DIR` for generated deliverables. The Host retains bounded file
  versions separately from scratch, workspace changes and review rollback.
- Desktop conversations can switch model and thinking level during an active
  task. The saved selection applies at the next normal model request, preserving
  the current stream and its retries, already-started tools and results, and the
  same conversation and turn. Composer shows queued or failed/unknown delivery.
- Tasks that finish before another request keep the choice for the next user
  turn. Existing subagents keep their own model. Native Pi, remote Host-owned
  sessions and headless runtimes retain their current capabilities.
- Plugins with workspace read access can discover the active local session's
  scratch directory without changing the project's registered folders.
- Windows chat links and images keep path separators before punctuation,
  so files in `.pi-desktop` session directories open at the intended path.
- Reply typography now reaches the surface it belongs to: Reply text size
  resizes the AI reply, the code blocks inside it, and the prompt bubble, while
  Interface text size moves only the interface, and the reply and code font
  pickers style their own text instead of inheriting the interface stack.
  An installation that only had an interface size keeps the transcript size it
  already showed, and from then on the two sizes are independent. Portable
  backups and config sync now carry the reply size, reply font, and the
  typography axes marker.
- Regenerating, retrying or editing a message in a long conversation no longer
  freezes other conversations and settings while the kept history is rewritten.
- When the shared AI runtime runs out of memory, every interrupted conversation
  now says that the shared runtime ran out of memory and the turn was
  interrupted, that the runtime restarts automatically, and to check what
  already ran before retrying, instead of blaming each conversation's own
  length (#3131).
- After a staged run reports a blocker, finishing it now requires a new
  completed report. A later report-less CompleteStage call or an ordinary
  completed turn used to mark the run finished and the goal achieved while the
  stored blocked report stayed unchanged; both now keep the run waiting until
  a new report replaces the blocker and its acceptance criteria are reported
  complete again (#3135).

Stable release notes shown in the app remain in
`packages/shared/src/changelog-*.ts`; this unreleased entry does not change the
current app version or retroactively amend a shipped release.

## 0.25.0-beta.3.mc.4 - Desktop check-in and offline dictation

- Manually check in from the sidebar beside Settings; wallet balance and daily status refresh together.
- Download an offline speech model once, then dictate into the composer. Audio stays on-device, and the transcript remains editable before sending.

## Unreleased - Pi Mobile

- See requests and progress in the session list and keep the latest reply
  above the keyboard. Typing folds the review panel without discarding answers.
- Return to the filtered list with a shared title transition or instant
  navigation when reduced motion is enabled.

## Unreleased - Composer screenshots and selection context menu

- Dismiss floating quote actions on right-click without clearing selected text.
- Add a camera action below the composer for region screenshots. Captures become
  draft attachments; Escape or right-click cancels without sending.

## Unreleased - Interrupted response recovery

- Automatically retry transient stream interruptions and timeouts even after
  thinking or text has arrived, retaining prior output and completed tools.
- Apply stream-stall recovery to delegated and one-shot model requests; preserve
  user Stop, permanent error handling and configured retry limits.

## Unreleased - Agent image result visibility

- Keep authorized-account image results in the final reply area instead of
  hiding them when tool processing collapses. Expanding details does not
  duplicate images; preview, save, references and saved-history display remain
  available without generating again.

## Unreleased - Claude cache duration in the composer

- Select five-minute or one-hour Claude prompt caching directly below the
  reasoning slider in the main-page model menu. The choice saves immediately
  and shares the model preference with advanced settings and MirrorCoding.

## Unreleased - Upstream v0.21.0-beta.4 synchronization

- Integrate the upstream sidebar submenus, background commands, plugin and
  transcript improvements, and work-panel width recovery while retaining the
  MirrorCoding fork's mobile, storage, image, account and side-chat features.
- Keep background commands scoped to their conversation in both composers.
  Closing a temporary side chat now confirms and stops its detached commands
  before recycling its records without stopping parent-conversation work.
- Preserve Image generation in the compact mode menu and keyboard navigation.

## Unreleased - Side-chat layout

- Simplify selected-text actions and annotations in main and side chat: compact
  ghost actions, borderless reference disclosure, small remove icons and source
  details on hover or keyboard focus instead of long IDs in the composer.
- Remove the duplicate composer-height transcript mask in temporary side chats.
  Main and side chat now share composer spacing, surface and responsive toolbar
  layout, with non-overlapping signed-in controls at narrow widths.

## Unreleased - MirrorCoding account benefits

- Show wallet balance to the left of the subscription bar. Confirm before
  opening the MirrorCoding wallet; Cancel and Escape keep the user in Pi.
- Hide the bar unless an active plan individually has more than CNY 0.50
  remaining, or is unlimited. Unknown wallet data is not shown as zero;
  authoritative server wallet/CNY fields are required for monetary display.
- Add a text-free subscription quota bar before the desktop model picker.
  Hover shows remaining percentage; click shows every active plan's quota,
  expiry and reset, plus a manual daily check-in action. Account settings
  expose the same panel.
- Add explicit permission, unavailable and verification states. Requires the
  new MirrorCoding Pi account-benefit endpoints and consent; no server
  deployment or client release is included.

## Unreleased - Desktop selected references and temporary side chat

- Select message text to attach source-aware references without replacing the
  current draft. References survive sending, queue editing and Smart Stop.
- Ask follow-up questions in a temporary WorkPanel Agent chat that inherits
  current effective context and shares the main conversation's workspace.
  Closing cancels its work and recycles temporary records, not project files.

## v0.20.4 (Android) - In-app update fixes

- An APK downloaded for an earlier update was offered for installation again
  once a newer release appeared, so the newer version could not be downloaded.
  Each download now belongs to the update it was started for. It is discarded
  after that version is installed or when another release is offered.
  Installation opens only the APK for the offered update.
- Updates can again be checked, downloaded and installed from the login
  screen before sign-in.
- Phones that kept such an APK from 0.20.3 or earlier need one manual install
  of the fixed release. From that release on, the stale record is cleared on
  start.

## v0.20.3 (Android) - Background notifications on vendor Android ROMs

- ColorOS, OriginOS, HyperOS and EMUI/MagicOS can freeze PI Mobile in the
  background despite its foreground service. Notifications then wait until the
  app is opened again. The app now detects attention it received minutes late
  while kept alive, and tells the user which switch to turn on for their phone.
- On phones known to freeze background apps, Activity explains the setting up
  front. Notices and Me can ask Android for the battery exemption and open the
  app settings.
- Returning from a system dialog now refreshes notification and battery
  state.

## Unreleased - Android companion redesign and session notifications

- Reorganize the Android companion into Sessions, Activity and Me tabs.
  Sessions lists work that needs you first, filters by computer and groups one
  computer's sessions by project. Conversations open over the tabs with
  directional transitions that honor reduced motion.
- Notify the phone when a shared session asks for an approval or an answer,
  finishes or fails. A visible phone shows an in-app toast and an Activity
  badge. A phone in the background shows an Android notification, which opens
  the conversation and disappears once the request is handled anywhere.
- Keep the relay connected in the background with a foreground service. Smart
  (the default) stays connected while shared work runs and for two minutes
  after; the other modes are Always and Off. Nothing arrives after the app is
  swiped away or force-stopped.
- Fix several companion issues:
  - Streaming wrote every loaded message to the phone cache; now it writes only
    the changed ones.
  - Live events stalled while the WebView was hidden; they now keep applying.
  - Network loss showed repeated errors; it now shows as offline state.
  - Share scopes were not localized.
  - Language and theme are now applied before the first paint.
  - Layouts broke on WebViews without `color-mix`.
  - Internal model instructions showed as empty rows.
- The desktop now reads settings once per mobile session-list page instead of
  twice per session.

## Unreleased - Ultra collaboration

- Add Ultra at the end of desktop reasoning controls and in the Android model
  sheet. Save it per session, reset it on model/group changes, and keep Fast
  independent. Running tasks retain their launch configuration.
- Resolve native reasoning independently for the parent and each delegate.
  Reuse background Task workers with proactive parallel-work guidance and an
  explicit native `Task.thinkingLevel` override. Never send `ultra` upstream.
- Preserve active workers during idle parent model changes and retain each
  completed worker's model, group and reasoning in history and resume.

## v0.15.10 - Upstream synchronization

This candidate integrates upstream main through `d96382d74`, including changes
after the stable v0.15.10 release. Workspace, desktop, Rust and Android versions
are aligned; this is a local integration, not a published fork release.

- Upgrade to Pi 0.99.1 with its unified model/account registry, native reasoning
  and output capabilities, image adapter API, and operation usage accounting.
- Add upstream Live Voice conversation and work handoff, including actual
  failure reasons, plus per-session Todo checklists and TodoWrite recovery.
- Improve long-conversation rendering and streaming, browser tab ownership and
  previews, input history, and the native inline reasoning slider.
- Integrate plugin composer/work-panel slots, MCP OAuth and configuration
  fixes, Windows/Portable update handling, and resumable truncated subagent
  reports. Include upstream marketplace ordering and macOS packaging cleanup.
- Preserve MirrorCoding account authorization, catalog-selected protocols,
  model/group selection, main-owned credentials, independent subagent Fast,
  model-change Fast reset, and the solid lightning indicator.
- Keep desktop/Android sharing, four task modes, direct and agent image
  generation, partial-response retention, and explicit continuation. Updates
  and issue feedback continue to target AR307/PI-Desktop.
- Fix integration-specific ESM resource paths, host-local tool lifetime,
  cancelled image download cards, and durable mobile queue message identity.

## v0.15.6-mirrorcoding.1

## Subagents run detached and wake the session

- Let the agent finish its turn while subagents keep working: delegates no
  longer hold the turn open or make the session read busy, so new prompts,
  queued work and Continue stay available.
- Wake the idle session automatically when background subagents finish: one
  queued marker turn delivers every undelivered report exactly once, and
  reports that settle during a busy turn arrive at that turn's boundary.
- Make Stop safe around delegation: stopping a turn (or a fatal turn error)
  no longer kills running subagents — TaskStop and the task card stay the
  explicit cancel — and stopped, aborted or restart-interrupted delegations
  can now be continued with `Task.resume`.
- Show background work while the session is idle: a sidebar status dot and a
  chip above the composer count the subagents still running.

## Android companion update

- Cache each conversation's recent transcript on the phone and resume from the
  last event cursor, so reopening or reconnecting costs deltas instead of a
  full history download; the cache is cleared on logout and revocation.
- Refresh live session state through a light `session/state` call and reload
  the model catalog only when the configuration changes.
- Cap transcript fields at the desktop display window so long sessions with
  oversized messages open reliably, and fetch any capped card's full content
  on demand in chunks.
- Load earlier history automatically when scrolling to the top.
- Group subagent work into collapsible cards, render Edit/Write tool results
  as line diffs, and mark context compactions in the transcript.
- Manage queued prompts from the phone: preview, remove, and "send now" into
  the running turn.
- Keep streaming smooth on long conversations: per-frame event batching,
  memoized message rendering, and offscreen paint skipping.
- Refresh the UI with modular styles, screen transitions, loading skeletons,
  and a streaming caret, honoring reduced-motion settings.

## Android companion

- Share a project or session through an eight-digit, same-account MC pairing.
- View desktop history, live text, thinking, tools, plans and image results on
  Android; continue messages, queue work, stop tasks and resolve approvals.
- Transfer files and reference images, preview generated images and use Android
  save/share. Keep execution, complete history and attachments on the computer.
- Restore login and pairings after restart, reconnect without replaying an
  uncertain generation, and revoke mobile access from desktop settings.
- Refine the conversation header, composer, sheets and motion, and allow the
  phone to choose Agent/Plan/Goal/Image, model/group, reasoning and declared
  image parameters for the current shared session.
- Add the separate MC native login, device, pairing and relay team contract.

## Image generation

- Add an Agent/Plan/Goal/Image split mode button and separate per-session image selection.
- Filter model menus by chat/image capability and keep model/group billing visible.
- Generate from explicit prompts and references through pi's image provider,
  using main-owned MirrorCoding authentication and the selected group.
- Persist image cards with preview, save, reference reuse and download-only retry.
- Let chat agents query image models and generate images with their own selection.
- Cancel image work through Stop and account sign-out. Preserve chat reasoning
  and report uncertain generation failures without automatically replaying them.
- Define the server team's image catalog and endpoint requirements separately.

## Work-panel window behavior

- Allow native window dragging from empty space beside work-panel tabs.
- Keep browser pages responsive when screenshot capture overlaps panel or
  window resizing, including concurrent and failed captures.

## Branch follow-up

- Point in-app updates and GitHub issue feedback at AR307/PI-Desktop.
- Let a parent model start a subagent on another MirrorCoding chat model
  without an empty delegation-catalog error.
- Use the last in-scope conversation's model when opening a new chat, including
  the home Composer chip before the session is persisted.
- Load the PI-Desktop source icon for Windows windows when Electron's
  default executable icon would otherwise appear.

## MirrorCoding account integration

- Added optional first-launch authorization and Settings → Account.
- Automatically synchronize account models and groups; select model then group
  with account-specific multipliers and dynamic billing labels.
- Keep tokens encrypted in main and relay all model calls with the selected
  group, native protocol and reasoning parameters.
- Retain partial output on interruption, refresh expiring grants concurrently,
  and support offline sign-out with deferred server revocation.
- Center welcome and running-task confirmation dialogs at normal/narrow widths.
- Existing manual providers and vendor-account connections remain available.

This desktop/mobile package is published as a MirrorCoding preview. The MC
server-side catalog, authorization and relay contract remains a separately
deployed dependency.
