# MirrorCoding Account And Model Routing

## Account benefits (client implementation, server support required)

Signed-in accounts expose wallet balance to the left of the subscription bar
before the composer model picker and a shared details/check-in panel in Account
settings. Balance uses server-provided raw wallet quota and CNY conversion,
formatted to two decimals. Unknown balance/conversion shows an em dash, never
a fabricated zero. Clicking balance opens a confirmation dialog; only Confirm
opens `https://console.mirrorcoding.xyz/wallet` in the external browser. Cancel
or Escape does not navigate. Browser-open failure is visible and retryable.

Show the bar only when an active, unexpired subscription individually has more
than CNY 0.50 remaining, or is unlimited. Exact CNY 0.50 is excluded and several
smaller balances cannot be summed to qualify. Missing CNY conversion hides
finite bars. No active/usable plan or a read error hides the bar, not a gray
placeholder. An open quota popup closes when its bar disappears so it cannot
float without an anchor. Account settings still provide details/check-in.
The closed bar has no
percentage text; hover and the accessible label provide it. Details list all
active subscriptions, expiry, remaining/total, consumed quota, reset and groups.
Finite remaining quota is weighted by total allocation: over 50% green,
over 20% through 50% yellow, 20% or less red. An active unlimited plan is green
and labeled Unlimited, not a percentage.
This is account-wide subscription allowance, not wallet balance or permission
to use a particular model/group.

Check-in requires an explicit button action and effective server permission.
Daily boundaries and one reward across website/Pi belong to the server. Wallet
rewards do not increase the subscription bar. No automatic check-in is run.
Reads happen on account change, panel open, visible focus, a visible 60-second
interval and manual refresh. Logout/account switches hide previous data; stale
responses cannot republish it. Account changes close the wallet confirmation.
Errors clear stale balances and hide the bar; settings explain the failure.

Main owns both authenticated requests and exposes sanitized data through
`mirrorCodingBenefits` and `mirrorCodingCheckIn` IPC. No token reaches renderer,
no benefits are persisted, and failures do not mutate catalog/provider rows.
The endpoints, wallet fields and additional read-only consent are defined in the
standalone [server requirements](../../mirrorcoding-account-benefits-server-requirements.md).
Production support is not implied by this client change.
See [account benefits ADR](../../adr/mirrorcoding-account-benefits.md).

MirrorCoding authorization is owned by Electron main and stored through
`safeStorage`. Renderer and Node sidecar processes receive account metadata,
model catalog data, and a short-lived loopback relay key; they never receive
the access or refresh token.

## Provider projection

Catalog synchronization keeps the existing group-scoped Provider rows for
historical session identities and creates one stable account-scoped Provider
per authorized account. The account row stores the union of callable models,
all group route metadata, billing ratios, image capabilities, and model-level
settings. `ModelBinding.mirrorCodingGroupId` identifies the selected group for
an account model.

The account row is a settings projection rather than a second selectable route
in the composer. Group rows remain the explicit `providerId` route for session
history. Updating account settings projects context, AI scheduling, temperature
and the preferred thinking level to retained group rows. A
catalog refresh preserves a selected group while that group still exposes the
model; an unavailable selection stays visible as invalid until the user chooses again.

### Group-managed chat capabilities

An optional `groups[].models[].capabilities` in the authenticated catalog
owns `max_output_tokens`, `thinking_levels`, `supports_images`, `supports_pdf`
and `native_web_search` together. Only valid text routes consume it. An
explicit false clears a previous grant. Image generation and Fast are separate.
The search transport must also support native search. A missing block leaves
the binding editable. A published output cap takes precedence over models.dev.

Advanced settings show these values read-only for the selected group. Host
applies each route's own values on sync and save. Keep the preferred thinking
level when allowed; the user still chooses a session level. Neither context
window nor subagent availability can be set through this block.

## Request path

```text
session providerId + modelId
  -> Electron resolves account binding and explicit group route
  -> loopback relay binding
  -> MirrorCoding Bearer + encoded X-Mirrorcoding-Group
  -> declared chat/image endpoint
```

The relay validates the model, selected group, endpoint and current catalog on
every request. It does not switch model, group, endpoint, or account after an
error. Existing non-MirrorCoding Provider and credential paths are unchanged.

Session launch places the temporary relay credential inside the runtime
provider's `headers` map, not at the provider object's top level. The current
binding overrides a stored header with the same case-insensitive name while
preserving unrelated custom headers. The relay recognizes the explicit
`x-pi-mirrorcoding-key` and each supported SDK's API-key carrier, including
Gemini's `x-goog-api-key`. All carriers still resolve an existing random local
binding; missing, unknown and invalidated keys remain rejected. These local
credentials are consumed at the relay and never forwarded upstream.

## Persistence and recovery

An empty successful catalog disables the managed rows. A failed refresh keeps
the last usable catalog. Historical sessions retain their provider identity;
logout disables managed rows and clears the account credential through the
existing revocation flow.

## Published permissions and protocol selection (2026-09-30)

The MC client-management catalog is authoritative. A group model needs text
mode for chat, or image mode plus image capabilities for generation. The same
ID in another group grants no permission. Store modes, endpoint types, Fast
capabilities and auto candidate groups without combining group permissions.

Select from the intersection of the group's endpoints, root supported_endpoints
and connected pi adapters. Exact known-model metadata prefers its native
protocol only when permitted; otherwise use Responses, Chat Completions,
Anthropic, Gemini order. Model names never grant an endpoint. This replaces the
2026-09-29 Claude-name override. Local SDK paths map to published upstream paths;
original IDs, user reasoning parameters and group identity remain unchanged.
No request-time protocol, model or group substitution is allowed.

## Group observations

`mirrorCodingGroupDetection` is a read-only IPC operation. Electron Main uses
the existing account transport to call `GET /api/pi-desktop/group-detection`
and validates the response once before returning typed observations. Access
tokens remain in Main. The server uses Pi authorization and its existing
group-detection controller, including current-user group filtering.

The renderer reads observations while the group picker is open, refreshes
every minute while visible and on focus, and stops on close. Account changes
discard previous-account observations. Failed reads clear displayed metrics;
gray bars, em dashes and existing status tooltips represent missing data.
Selection remains available independently of detection requests.

Cache rate uses the server-configured window. Output speed and first-token
time cover the last hour; 60 chronological minute samples form the compact
availability strip. The client neither probes models nor changes catalog,
session, account or billing state.

## Advanced model settings

Each row follows its own selected group immediately. An unassigned model
saves the first group shown; an unavailable saved group requires reselection.
Native web search is selectable on `openai-response`, `anthropic` and `gemini`
chat routes. Gemini sends Google Search alongside existing function tools;
grounded sources use the hosted-search row. Switching to an unsupported route shows the option off without
discarding the model preference. The actual request wire gates tool inclusion.

## Fast requests

The Advanced Fast checkbox permits `/fast` for the model only on declared
Fast routes. The command uses the same session `fast` field as the manual
picker, never OpenAI priority. The picker remains independent of command
opt-in. Saving settings does not request Fast. A request can still be turned
off after its grant is withdrawn.

Fast is a per-session next-turn preference, off for new sessions. Rust stores
it alongside existing settings, atomically with provider/model updates. Main
coordinates both desktop and mobile writes and pushes configuration changes.
Current tasks capture their launch settings; edits do not change tool
continuations. Queued tasks read the persisted selection when actually launched.
Mobile reconnects read this launch snapshot rather than sampling saved settings.

Fast is enabled only for the selected model/group/Chat-or-Responses endpoint
when declared by the directory. The native model panel shows requested Fast,
not a guarantee of acceleration or a client-computed surcharge. Selecting a
different model or group clears the next-turn preference, even if the new
selection supports Fast. The user must opt in again. Reselecting the same
combination or changing reasoning alone preserves the preference. Mobile stages
this reset until Apply; Cancel does not change the saved preference. A single
mobile save may include an explicit Fast opt-in after the new selection.
Unsupported combinations remain unavailable. The desktop composer represents
requested Fast with a small solid lightning icon; its tooltip and accessible
label preserve the requested-state wording, not a claim of actual acceleration.

The final pi payload hook composes existing extension hooks, preserving reasoning
and limits, then writes service_tier: fast. Off omits the field. Images, titles,
prompt enhancement and compaction do not inherit Fast. Relay rechecks current
capability before dispatch; credentials remain exclusively in main.

Task.fast is independent of the parent. New runs default off; resume omission
retains the child's previous value, and explicit values change the resumed run.
Authorization to use a subagent model is still explicit. Unsupported Fast fails
before starting the child. Parallel children keep independent settings, including
tool continuation and durable delegation details. Resume cannot replace a missing
model. MC failures never downgrade speed or select an alternate model/group.

pi_fast_unavailable and model_or_group_unavailable refresh the directory and
preserve input. invalid_service_tier is non-retryable; 402 is a balance/subscription
error without removing models. Existing 401 renewal and pre-output 429/503 retry
boundaries remain. Final request diagnostics record protocol/model/group/tier,
never credentials or prompt bodies.
