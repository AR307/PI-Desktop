# ADR mirrorcoding-account-provider-model-routing: MirrorCoding Account Provider With Model-Level Group Routing

## Status

Accepted

## Context

MirrorCoding authorization belongs to one account, while the catalog exposes
multiple billing groups that may expose the same model. Persisting one normal
Provider row per group made the settings surface group-first and duplicated
the model configuration. It also made model-level limits and reasoning
settings drift between groups.

The session contract still stores `providerId + modelId`. Existing sessions
must keep their explicit group route, so replacing group rows outright would
silently change historical requests.

## Decision

Catalog synchronization now creates one stable account-scoped MirrorCoding
Provider containing the union of authorized models and a complete group-route
projection. Each `ModelBinding` stores the selected `mirrorCodingGroupId` and
model-level runtime settings. Existing group-scoped rows remain enabled for
current sessions and are projected with the account model settings.

Electron resolves a request as follows:

1. Read the requested Provider's projected chat binding. Replacing a group
   binding with the account row would apply the wrong route's capabilities.
2. Resolve the group from the session's group Provider or the binding's
   `mirrorCodingGroupId`.
3. Bind the selected model and group to the main-process loopback relay.
4. Inject the account Bearer token and exactly one encoded group header.

The sidecar receives only the temporary loopback key. Other API-key and
vendor-account Providers keep their existing storage and request paths.

## Consequences

- Account preferences apply to each group. When published, the group's output
  limit, thinking ladder, input modalities and native search take precedence
  on that route, even when another group exposes the same model ID.
- Group changes remain explicit and survive catalog refresh. An unavailable
  saved group is not replaced; the user must select a valid group.
- Historical sessions retain their group Provider identity and do not silently
  switch to the account default.
- The provider list contains an internal account projection in addition to
  retained group rows; renderer model menus keep the group rows as the
  selectable route identities and hide the projection from duplicate choices.

## Amendment: group observations (2026-12-10)

Group choice now includes the server's existing availability, cache and latency
observations. A narrow read-only IPC delegates the authenticated request to
the existing Main account transport; the renderer receives only typed metrics.
Reusing the server controller preserves website filtering and avoids a second
probe or credential path. Selection and stored routing remain independent of
observation failures. The server endpoint must be deployed with the client
feature for live metrics.

## Validation

Rust provider tests cover account projection, model-setting propagation and
refresh retention. Desktop typecheck and model-settings user-path tests cover
the model-first renderer surface. Live MirrorCoding acceptance remains
dependent on the controlled local MC service.

## Amendment: published capabilities and independent Fast (2026-09-30)

The client-management contract now publishes modes, per-endpoint Fast support,
and endpoint paths. The prior Claude-name override is removed: model identity
is not permission to use an undeclared endpoint. Native protocol preference
still applies when exact model metadata and the directory agree.

Fast belongs to the current persisted session selection, not a global or
per-model remembered default. Changing model/group resets it to off; an explicit
opt-in after selection can be saved atomically with that selection. This avoids
silently applying a possibly billable option to another model. Reasoning-only
edits and already running requests preserve their Fast settings.
Rust remains the only persistence owner. One main-process configuration service
serves IPC and mobile, replacing the renderer's private pending-selection queue.
A transient launch snapshot distinguishes running requests from next-turn edits,
including reconnecting phones; it is released by the existing turn finalizer.

A final payload hook composes pi's existing hooks instead of adding an adapter.
Subagents validate their own resolved binding, never inherit parent Fast, and
retain their own preference on resume. Explicit subagent authorization remains.
A missing resumed binding is an actionable error rather than an alternate-model
continuation. Costs and actual upstream acceleration are not inferred locally.
