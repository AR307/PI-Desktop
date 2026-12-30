/**
 * Host-owned one-shot completion behind the plugin `agent.complete` API. No
 * session history is implied: the caller supplies the full Context and tools
 * stay empty.
 */

import type {
  Api,
  AssistantMessageEventStream,
  Context,
  Model,
  SimpleStreamOptions,
} from "@earendil-works/pi-ai";
import { addUsage, type MessageUsage, type ProviderRetryRule, type ThinkingLevel } from "@pi-desktop/shared";
import { responseOutcome, responseOutcomeError, responseDiagnostics } from "./response-outcome.js";
import { upstreamRequestDiagnostics, type RequestDiagnostics } from "./request-diagnostics.js";
import { accountModelStream } from "./request-usage.js";
import { requestThinkingLevel } from "./thinking-level.js";
import type { ClassifiedAgentError } from "./agent-errors.js";
import { clampOutputToContext } from "./output-cap.js";
import { assistantContent, usageFromPi } from "./agent-messages.js";
import {
  buildProviderModel,
  copilotRequestHeaders,
  createProviderModels,
  providerRequestFetch,
  type RuntimeProviderConfig,
} from "./provider-binding.js";
import {
  openCodeEndpointFromProvider,
  withOpenCodeSessionHeaders,
} from "./opencode-session-headers.js";
import { withSessionAffinityOptions } from "./session-affinity.js";
import { mergeProviderHeaders, withProviderHeaders } from "./provider-headers.js";
import {
  withProviderFetchFailure,
  type ProviderFetchFailure,
} from "./provider-transport-recovery.js";
import {
  captureProviderResponse,
  streamIdleTimeoutMs,
  withStreamIdleTimeout,
  matchesAdditionalProviderRetry,
  classifyProviderError,
  createProviderRetryStream,
  delayWithAbort,
  PROVIDER_RATE_LIMIT_MAX_RETRIES,
  PROVIDER_TRANSIENT_MAX_RETRIES,
  isTransientProviderRetryCode,
  providerRateLimitDelayMs,
  providerSetupRetryDelayMs,
} from "./provider-retry.js";

export type OneShotCompleteStream = (
  model: Model<Api>,
  context: Context,
  options?: SimpleStreamOptions,
) => AssistantMessageEventStream;

export type OneShotCompleteOptions = {
  signal?: AbortSignal;
  stream?: OneShotCompleteStream;
  providerRetryRules?: ProviderRetryRule[];
  infiniteProviderRetry?: boolean;
  /** Optional hard cap for callers whose response schema has a small bound. */
  maxOutputTokens?: number;
  emptyErrorCode?: string;
  emptyErrorMessage?: string;
  /** Conversation id forwarded to OpenCode as `x-opencode-session`. */
  sessionId?: string;
  /**
   * Observe each physical attempt's identified usage as it is reported, so a
   * caller can write the ledger even when a later attempt fails.
   */
  onUsage?: (usage: MessageUsage) => void;
};

export type OneShotCompleteResult = {
  text: string;
  usage?: MessageUsage;
};

function completeError(
  code: string,
  message: string,
  details?: Record<string, unknown>,
  retriable = false,
): Error & { errorCode: string; data?: Record<string, unknown> } {
  return Object.assign(new Error(message), {
    errorCode: code,
    data: { ...(details ?? {}), errorCode: code, retriable },
  });
}

type OneShotRetryState = {
  usage?: MessageUsage;
  request?: RequestDiagnostics;
  requestAttempts: number;
  providerStatus?: number;
  providerHeaders?: Record<string, string>;
  providerFailure?: ProviderFetchFailure;
  transientRetryAttempt: number;
  rateLimitRetryAttempt: number;
};

function createOneShotRequestOptions(
  provider: RuntimeProviderConfig,
  model: Model<Api>,
  context: Context,
  thinkingLevel: ThinkingLevel,
  options: OneShotCompleteOptions,
  state: OneShotRetryState,
): SimpleStreamOptions {
  const requestOptions: SimpleStreamOptions = withProviderHeaders(
    withOpenCodeSessionHeaders(
      {
        maxTokens: clampOutputToContext(
          model,
          context,
          options.maxOutputTokens === undefined
            ? undefined
            : Math.min(model.maxTokens, Math.max(1, Math.floor(options.maxOutputTokens))),
        ),
        ...(options.signal ? { signal: options.signal } : {}),
        maxRetries: 0,
        reasoning: requestThinkingLevel(model, thinkingLevel),
        fetch: providerRequestFetch(
          model.api,
          captureProviderResponse(
            undefined,
            (response, _requestBytes, failure) => {
              state.providerStatus = response?.status;
              state.providerHeaders = response?.headers;
              state.providerFailure = failure;
            },
            (value) => {
              state.request = upstreamRequestDiagnostics(value, provider);
              state.requestAttempts++;
            },
          ),
          provider.authKind,
        ),
      },
      {
        ...openCodeEndpointFromProvider(provider, model),
        sessionId: options.sessionId,
      },
    ),
    mergeProviderHeaders(copilotRequestHeaders(provider, context), provider.headers),
    model.api,
  );
  return withSessionAffinityOptions(requestOptions, {
    provider,
    api: model.api,
    baseUrl: model.baseUrl,
    sessionId: options.sessionId,
  });
}

function createOneShotRetryController(
  providerId: string,
  options: OneShotCompleteOptions,
  state: OneShotRetryState,
) {
  return {
    claim: (error: ClassifiedAgentError) => {
      if (options.signal?.aborted || error.details?.origin === "local") return undefined;
      const matched = matchesAdditionalProviderRetry(error, options.providerRetryRules, providerId, state.providerStatus);
      if (!matched && !error.retriable) return undefined;
      const infinite = matched && options.infiniteProviderRetry === true;
      if (error.code === "PROVIDER_RATE_LIMITED") {
        if (!infinite && state.rateLimitRetryAttempt >= PROVIDER_RATE_LIMIT_MAX_RETRIES) return undefined;
        return ++state.rateLimitRetryAttempt;
      }
      if (!matched && !isTransientProviderRetryCode(error.code)) return undefined;
      if (!infinite && state.transientRetryAttempt >= PROVIDER_TRANSIENT_MAX_RETRIES) return undefined;
      state.transientRetryAttempt += 1;
      return state.transientRetryAttempt;
    },
    headers: () => state.providerHeaders,
    status: () => state.providerStatus,
    failure: () => state.providerFailure,
  };
}

function finishOneShotResult(
  result: Awaited<ReturnType<AssistantMessageEventStream["result"]>>,
  options: OneShotCompleteOptions,
  state: OneShotRetryState,
  diagnostic: Record<string, unknown>,
): OneShotCompleteResult {
  if (result.stopReason === "aborted") {
    throw completeError("TURN_ABORTED", "The completion was aborted.");
  }
  const error = responseOutcomeError(responseOutcome(result));
  if (error) throw completeError(error.code, error.message, { response: diagnostic });
  const text = assistantContent(result.content).text.trim();
  if (!text) {
    throw completeError(
      options.emptyErrorCode ?? "EMPTY_COMPLETION",
      options.emptyErrorMessage ?? "The model returned no text.",
      { response: diagnostic },
    );
  }
  return { text, usage: state.usage ?? usageFromPi(result.usage) };
}

function oneShotRetryDelayMs(
  error: ClassifiedAgentError,
  attempt: number,
  headers?: Readonly<Record<string, string>>,
): number {
  return error.code === "PROVIDER_RATE_LIMITED"
    ? providerRateLimitDelayMs(attempt, headers)
    : providerSetupRetryDelayMs(attempt, undefined, headers);
}

async function waitForOneShotRetry(
  delayMs: number,
  signal?: AbortSignal,
): Promise<void> {
  try {
    await delayWithAbort(delayMs, signal);
  } catch (error) {
    if (signal?.aborted || (error instanceof Error && error.name === "AbortError")) {
      throw completeError("TURN_ABORTED", "The completion was aborted.");
    }
    throw error;
  }
}

/**
 * Run one independent completion with the caller's context and no tools.
 * Provider setup retries follow the same controller as the agent runtime.
 */
export async function completeOneShot(
  provider: RuntimeProviderConfig,
  context: Context,
  thinkingLevel: ThinkingLevel,
  options: OneShotCompleteOptions = {},
): Promise<OneShotCompleteResult> {
  const model = buildProviderModel(provider);
  const models = createProviderModels(provider, model);
  const streamSimple = options.stream ?? ((requestModel, requestContext, streamOptions) =>
    models.streamSimple(requestModel, requestContext, streamOptions));
  const state: OneShotRetryState = {
    requestAttempts: 0,
    transientRetryAttempt: 0,
    rateLimitRetryAttempt: 0,
  };
  const requestOptions = createOneShotRequestOptions(
    provider,
    model,
    context,
    thinkingLevel,
    options,
    state,
  );
  const retryController = createOneShotRetryController(provider.id, options, state);

  const startedAt = Date.now();
  let emptyRetried = false;
  for (let index = 1; ; index++) {
    const stallAbort = new AbortController();
    let setupExhausted = false;
    const retryStream = createProviderRetryStream(
      model,
      context,
      {
        ...requestOptions,
        signal: options.signal ? AbortSignal.any([options.signal, stallAbort.signal]) : stallAbort.signal,
      },
      (retryOptions) => {
        state.request = undefined;
        state.providerStatus = undefined;
        state.providerHeaders = undefined;
        state.providerFailure = undefined;
        return accountModelStream(
          model,
          () => streamSimple(model, context, retryOptions),
          {
            providerId: provider.id,
            nativeCost: provider.modelConfig?.nativeCost,
            onUsage: (attemptUsage) => {
              state.usage = addUsage(state.usage, attemptUsage);
              options.onUsage?.(attemptUsage);
            },
          },
        );
      },
      {
        ...retryController,
        claim: (error) => {
          const retry = retryController.claim(error);
          setupExhausted = retry === undefined;
          return retry;
        },
      },
    );
    const stream = withStreamIdleTimeout(retryStream, model, streamIdleTimeoutMs(), () => stallAbort.abort());
    const result = await stream.result();
    const requestId = state.providerHeaders?.["x-request-id"] ?? state.providerHeaders?.["request-id"];
    const diagnostic = {
      ...responseDiagnostics(result, Math.max(index, state.requestAttempts)),
      ...state.request,
      ...(state.providerStatus !== undefined ? { httpStatus: state.providerStatus } : {}),
      ...(requestId ? { requestId } : {}),
      ...(provider.mirrorCodingGroupId ? { group: provider.mirrorCodingGroupId } : {}),
      durationMs: Date.now() - startedAt,
    };
    const outcome = responseOutcome(result);
    if (outcome === "empty" && !emptyRetried && !options.signal?.aborted) {
      emptyRetried = true;
      continue;
    }
    if (outcome !== "interrupted") return finishOneShotResult(result, options, state, diagnostic);

    const error = withProviderFetchFailure(
      classifyProviderError(
        result.errorMessage || result.errorDetails || (result as { cause?: unknown }).cause !== undefined
          ? result
          : "Completion failed.",
        state.providerStatus,
      ),
      state.providerFailure,
    );
    const attempt = setupExhausted ? undefined : retryController.claim(error);
    if (attempt === undefined) {
      throw completeError(error.code, error.message.trim() ? error.message : "Completion failed.", { ...error.details, response: diagnostic }, error.retriable);
    }
    await waitForOneShotRetry(
      oneShotRetryDelayMs(error, attempt, state.providerHeaders),
      options.signal,
    );
  }
}
