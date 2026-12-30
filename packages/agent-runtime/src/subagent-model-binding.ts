import { withMirrorCodingFast } from "./mirrorcoding-fast.js";
import { claudeCacheOptions } from "./claude-cache.js";
import { createToolCallIdentity } from "./tool-call-dedupe.js";
import { accountModelStream, type UsageObserver } from "./request-usage.js";
import {
  buildProviderModel,
  copilotRequestHeaders,
  createProviderModels,
  providerRequestFetch,
  providerRequestKey,
  type RuntimeProviderConfig,
} from "./provider-binding.js";
import {
  openCodeEndpointFromProvider,
  withOpenCodeSessionHeaders,
} from "./opencode-session-headers.js";
import { withSessionAffinityOptions } from "./session-affinity.js";
import { mergeProviderHeaders, withProviderHeaders } from "./provider-headers.js";
import { clampOutputToContext, requestTranscript } from "./output-cap.js";
import {
  agentThinkingLevel as agentThinkingLevelFor,
  omitThinkingModel as withOmittedThinking,
} from "./thinking-level.js";
import { captureProviderResponse, carriesRetryDelayHeaders, createProviderRetryStream, streamIdleTimeoutMs, withStreamIdleTimeout } from "./provider-retry.js";
import type { AgentOptions } from "@earendil-works/pi-agent-core";
import type { SubagentThinkingLevel } from "@pi-desktop/shared";
import { upstreamRequestDiagnostics, type RequestDiagnostics } from "./request-diagnostics.js";
import type { ClassifiedAgentError } from "./agent-errors.js";
import type { ProviderFetchFailure } from "./provider-transport-recovery.js";

export type SubagentProviderRetryState = {
  headers?: Record<string, string>;
  status?: number;
  failure?: ProviderFetchFailure;
  meaningful?: boolean;
  request?: RequestDiagnostics;
  attempts?: number;
  requestId?: string;
  startedAt?: number;
  claim: (error: ClassifiedAgentError, phase: "request" | "stream") => number | undefined;
};

/** Transport and credentials for one exact provider/model; replace together on fallback. */
export function subagentModelBinding(opts: {
  provider: RuntimeProviderConfig;
  thinkingLevel: SubagentThinkingLevel;
  sessionId: string;
  maxTokens?: number;
  onUsage?: UsageObserver;
  uniqueToolCalls?: ReturnType<typeof createToolCallIdentity>;
}, retry: SubagentProviderRetryState) {
  // A definition may cap the delegate's own output (issue #171). The
  // catalog's published limit keeps applying otherwise, so this is an
  // override on the built model, never a substituted default. The adapters
  // derive max_tokens / max_completion_tokens / max_output_tokens from this
  // field, which is why the sibling `thinkingLevelMap` override below can
  // share the same object.
  const builtModel = buildProviderModel(opts.provider);
  const model =
    opts.maxTokens !== undefined
      ? { ...builtModel, maxTokens: opts.maxTokens }
      : builtModel;
  const models = createProviderModels(opts.provider, model);
  const omitThinking = opts.thinkingLevel === "omit";
  const agentThinkingLevel = agentThinkingLevelFor(opts.thinkingLevel);
  // The Responses adapter's low-level stream still uses a model-level
  // `off` mapping as its fallback. Null it only for the omit path so the
  // provider receives no synthesized reasoning setting at all.
  const omitThinkingModel = omitThinking ? withOmittedThinking(model) : model;
  const requestKey = providerRequestKey(opts.provider);
  const uniqueToolCalls = opts.uniqueToolCalls ?? createToolCallIdentity();
  return {
    model,
    agentThinkingLevel,
    streamFn: (m, context, options) => {
      // Empty or pre-content retries belong to the same response. A completed
      // tool/answer starts a new response with its own counters.
      if (retry.meaningful !== false) {
        retry.startedAt = Date.now();
        retry.attempts = 0;
      }
      retry.meaningful = false;
      retry.requestId = undefined;
      retry.request = undefined;
      retry.headers = undefined;
      retry.status = undefined;
      retry.failure = undefined;
      const requestContext = requestTranscript(m, context);
      const requestOptions = withProviderHeaders(
        withOpenCodeSessionHeaders(
          {
            ...options,
            ...claudeCacheOptions(m, opts.provider.modelConfig, options),
            // Same request-side output cap as the parent runtime: the
            // `omit` branch hits pi-ai's low-level `stream` which never
            // re-derives max_tokens (issue B).
            maxTokens: clampOutputToContext(m, requestContext, options?.maxTokens),
            maxRetries: 0,
            sessionId: opts.sessionId,
            // The delegate shares the parent's session id for gateway
            // affinity, so it must not continue or replace the parent's
            // server-side message thread, which pi-ai keys by session id.
            disableContinuation: true,
            fetch: providerRequestFetch(
              m.api,
              captureProviderResponse(options?.fetch, (response, _bytes, failure) => {
                retry.failure = failure;
                retry.status = response?.status;
                retry.requestId = response?.headers["x-request-id"] ?? response?.headers["request-id"];
                retry.headers = carriesRetryDelayHeaders(
                  response?.status,
                )
                  ? response?.headers
                  : undefined;
              }, (request) => { retry.request = upstreamRequestDiagnostics(request, opts.provider); retry.attempts = (retry.attempts ?? 0) + 1; }),
              opts.provider.authKind,
            ),
          },
          {
            ...openCodeEndpointFromProvider(opts.provider, m),
            sessionId: opts.sessionId,
          },
        ),
        mergeProviderHeaders(
          copilotRequestHeaders(opts.provider, context),
          opts.provider.headers,
        ),
        m.api,
      );
      // The conversation key rides the same options object the retry stream
      // reuses, so every attempt of this delegate carries the parent session's
      // id rather than only the first.
      const sessionOptions = withSessionAffinityOptions(requestOptions, {
        provider: opts.provider,
        api: m.api,
        baseUrl: m.baseUrl,
        sessionId: opts.sessionId,
      });
      const stallAbort = new AbortController();
      const retryStream = createProviderRetryStream(
        m,
        requestContext,
        withMirrorCodingFast({
          ...sessionOptions,
          signal: AbortSignal.any([...(options?.signal ? [options.signal] : []), stallAbort.signal]),
        }, opts.provider),
        (retryOptions) => {
          retry.headers = undefined;
          retry.status = undefined;
          retry.failure = undefined;
          return accountModelStream(m, () =>
            omitThinking
              ? models.stream(omitThinkingModel, requestContext, retryOptions)
              : models.streamSimple(m, requestContext, retryOptions), {
                providerId: opts.provider.id,
                nativeCost: opts.provider.modelConfig?.nativeCost,
                onUsage: opts.onUsage,
              });
        },
        {
          claim: (error, phase) => retry.claim(error, phase),
          headers: () => retry.headers,
          status: () => retry.status,
          failure: () => retry.failure,
        },
      );
      return uniqueToolCalls(withStreamIdleTimeout(retryStream, m, streamIdleTimeoutMs(), () => stallAbort.abort()), context.messages);
    },
    getApiKey: async () => requestKey || undefined,
  } satisfies Pick<AgentOptions, "streamFn" | "getApiKey"> & {
    model: typeof model;
    agentThinkingLevel: typeof agentThinkingLevel;
  };
}
