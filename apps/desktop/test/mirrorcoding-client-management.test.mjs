import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import test from "node:test";

const hooks = registerHooks({
  resolve(specifier, context, next) {
    if (specifier.startsWith(".") && !/\.[cm]?[jt]s$/.test(specifier)) {
      try { return next(`${specifier}.ts`, context); } catch {}
    }
    return next(specifier, context);
  },
});
const { parseCatalog, compileCatalog } = await import("../electron/main/mirrorcoding/catalog.ts");
hooks.deregister();
const modelsDev = { findModel: () => undefined, anthropicThinkingFor: () => undefined };
const input = () => ({ success: true, data: {
  user: { id: 42, display_name: "QA" },
  supported_endpoints: {
    openai: { method: "POST", path: "/v1/chat/completions" },
    "openai-response": { method: "POST", path: "/proxy/responses" },
  },
  groups: [{ id: "中文", name: "中文", description: "", ratio: 0.06, dynamic_billing: false,
    models: [{ id: "CLAUDE-test", modes: ["text"], supported_endpoint_types: ["openai"],
      fast: { enabled: true, supported_endpoint_types: ["openai"] } },
      { id: "video", modes: ["video"], supported_endpoint_types: ["openai"] },
      { id: "gpt-test", modes: ["text"], supported_endpoint_types: ["openai-response"] }] }],
} });

test("new catalog retains per-group modes and Fast; Claude names do not grant Messages", () => {
  const catalog = parseCatalog(input());
  assert.deepEqual(catalog.groups[0].models[0].modes, ["text"]);
  assert.deepEqual(catalog.groups[0].models[0].fast, { enabled: true, supportedEndpointTypes: ["openai"] });
  const group = compileCatalog(catalog, modelsDev).groups[0];
  assert.deepEqual(group.metadata.routes, { "CLAUDE-test": "openai", "gpt-test": "openai-response" });
  assert.equal(group.metadata.modelCapabilities["CLAUDE-test"].fast.enabled, true);
  assert.equal(group.metadata.supportedEndpoints["openai-response"].path, "/proxy/responses");
  assert.deepEqual(group.models.map(model => model.id), ["CLAUDE-test", "gpt-test"]);
});

test("a successful empty publication is empty, and group capabilities never authorize each other", () => {
  const raw = input();
  raw.data.groups.push({ ...raw.data.groups[0], id: "other", models: [{ id: "CLAUDE-test", modes: ["image"], supported_endpoint_types: ["openai"] }] });
  assert.deepEqual(compileCatalog(parseCatalog(raw), modelsDev).groups[1].models, []);
  raw.data.groups = [];
  assert.deepEqual(compileCatalog(parseCatalog(raw), modelsDev).groups, []);
});

test("a group publishes chat limits and inputs independently of image generation and user settings", () => {
  const raw = input();
  const capabilities = {
    max_output_tokens: 64000, thinking_levels: ["low", "medium", "high"],
    supports_images: true, supports_pdf: true, native_web_search: true,
    context_window: 999999, available_for_subagents: true,
  };
  const model = raw.data.groups[0].models[2];
  model.capabilities = capabilities;
  raw.data.groups.push({ ...raw.data.groups[0], id: "second", models: [{
    ...model, capabilities: { ...capabilities, max_output_tokens: 16000, thinking_levels: ["off"],
      supports_images: false, supports_pdf: false, native_web_search: false },
  }] });
  const [first, second] = compileCatalog(parseCatalog(raw), modelsDev).groups;
  const binding = first.models.find(item => item.id === model.id);
  assert.equal(binding.maxTokens, 64000);
  assert.deepEqual(binding.thinkingLevels, ["low", "medium", "high"]);
  assert.equal(binding.defaultThinkingLevel, "medium");
  assert.equal(binding.supportsImages, true);
  assert.equal(binding.supportsDocuments, true);
  assert.equal(binding.nativeWebSearch, true);
  assert.notEqual(binding.contextWindow, 999999);
  assert.equal(binding.availableForSubagents, undefined);
  assert.equal(first.metadata.imageRoutes, undefined);
  assert.equal(second.models[0].maxTokens, 16000);
  assert.deepEqual(second.models[0].thinkingLevels, ["off"]);
  assert.equal(second.models[0].supportsImages, false);
  assert.equal(second.models[0].supportsDocuments, false);
  assert.equal(second.models[0].nativeWebSearch, false);
});
