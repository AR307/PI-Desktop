import { useState } from "react";
import { createRoot } from "react-dom/client";
import { createInstance } from "i18next";
import { I18nextProvider } from "react-i18next";
import { en, zhCN } from "@pi-desktop/i18n";
import type { ProviderPublic } from "@pi-desktop/shared";
import { useAppStore } from "../../apps/desktop/src/stores/app-store";
import { useMirrorCoding } from "../../apps/desktop/src/features/account/state";
import { useComposerModelMenu } from "../../apps/desktop/src/features/chat/composer/hooks/useComposerModelMenu";
import { ComposerModelPicker } from "../../apps/desktop/src/features/chat/composer/ComposerModelPicker";

const i18n = createInstance();
const models = ["model-a", "model-b"].map(id => ({ id, contextWindow: 128000, maxTokens: 8192, thinkingLevels: ["low", "high", "xhigh"] as const, defaultThinkingLevel: "high" as const }));
const providers: ProviderPublic[] = ["alpha", "beta", "empty"].map((id) => ({
  id, name: id, vendorKey: "mirrorcoding", type: "openai_compatible", protocol: "openai_compatible", enabled: true,
  authKind: "mirrorcoding", hasSecret: false, createdAt: "2026-12-10", updatedAt: "2026-12-10",
  models: models.map(model => ({ ...model, thinkingLevels: [...model.thinkingLevels], mirrorCodingGroupId: id })),
  mirrorCoding: { scope: "group", accountId: 1, groupId: id, groupName: id === "beta" ? "Beta / 低延迟分组" : id,
    description: id === "alpha" ? "Standard" : "", ratio: id === "beta" ? 1.5 : 1, dynamicBilling: false,
    routes: { "model-a": "openai-response", "model-b": "openai-response" },
    modelCapabilities: Object.fromEntries(models.map(m => [m.id, { modes: ["text"], fast: { enabled: true, supportedEndpointTypes: ["openai-response"] } }])),
  },
}));
const regular: ProviderPublic = { ...providers[0], id: "regular", name: "Local", authKind: "none", mirrorCoding: undefined };
useAppStore.setState({
  providers: [...providers, regular], recentModels: [], activeSessionId: null,
  draftConfiguration: { mode: "agent", providerId: "alpha", modelId: "model-a", thinkingLevel: "low", ultra: false, fast: false },
});
useMirrorCoding.setState({ account: { status: "connected", account: { id: 1, displayName: "Fixture" }, sync: "success", authorizationExpiresAt: 1900000000000, pendingRevocation: false } });

function Fixture() {
  const draft = useAppStore(state => state.draftConfiguration)!;
  const configureActiveSession = useAppStore(state => state.configureActiveSession);
  const provider = providers.concat(regular).find(p => p.id === draft.providerId);
  const [task, setTask] = useState<"chat" | "image">("chat");
  const [image, setImage] = useState({ providerId: "alpha", modelId: "model-a" });
  const controller = useComposerModelMenu({
    task, mode: "agent", activeSessionId: null, provider, modelId: draft.modelId,
    thinkingLevel: draft.thinkingLevel, thinkingProvider: undefined, controlsBlocked: false, configureActiveSession,
    imageSelection: image, onSelectImage: async next => setImage(next),
  });
  globalThis.fixtureTask = setTask;
  return <div style={{ position: "absolute", bottom: 32, right: 20 }}>
    <ComposerModelPicker t={i18n.t} controller={controller} modelLabel={draft.modelId ?? ""}
      thinkingLabel={draft.thinkingLevel} thinkingLevel={draft.thinkingLevel}
      selectedProviderId={task === "image" ? image.providerId : draft.providerId}
      selectedModelId={task === "image" ? image.modelId : draft.modelId}
      controlsBlocked={false} onCloseOtherMenus={() => {}} />
  </div>;
}

const assert = (value: unknown, message: string) => { if (!value) throw new Error(message); };
const frame = () => new Promise(resolve => requestAnimationFrame(resolve));
async function until(check: () => boolean, message: string) {
  const deadline = performance.now() + 5000;
  while (!check()) { if (performance.now() > deadline) throw new Error(message); await frame(); }
  await frame();
}
const click = (selector: string) => { const node = document.querySelector<HTMLButtonElement>(selector); assert(node, `Missing ${selector}`); node!.click(); };
const group = () => Boolean(document.querySelector(".mirrorcoding-group-option"));
const menu = () => Boolean(document.querySelector(".composer-model-menu.is-open"));
const draft = () => useAppStore.getState().draftConfiguration!;

globalThis.pickerProbe = async () => {
  await i18n.init({ lng: "zh-CN", resources: { en: { translation: en }, "zh-CN": { translation: zhCN } } });
  createRoot(document.getElementById("root")!).render(<I18nextProvider i18n={i18n}><Fixture /></I18nextProvider>);
  await until(() => Boolean(document.querySelector(".composer-model-thinking-chip")), "mount");
  click(".composer-model-thinking-chip");
  await until(() => group() && document.body.textContent!.includes("67.2%"), "current model group page and metrics");
  assert(!document.querySelector(".composer-model-search"), "opening current model must start at groups");
  assert(document.querySelector('.mirrorcoding-group-metrics > span')?.getAttribute("title") === "120 min", "server cache window");
  assert(!document.body.textContent?.includes("成功率"), "availability is a strip, not success-rate copy");
  assert(document.querySelectorAll('.mirrorcoding-group-option:first-child .mirrorcoding-group-availability-point').length === 60, "latest sixty server minutes");
  assert(document.querySelectorAll('.mirrorcoding-group-option:nth-child(2) [data-quality="unavailable"]').length === 8, "zero success is red, not unknown");
  assert(document.querySelectorAll('.mirrorcoding-group-option:nth-child(3) [data-quality="unknown"]').length === 60, "unreported group is gray");
  assert(document.activeElement?.getAttribute("aria-checked") === "true", "current group gets focus");

  click('.composer-fast-setting [role="switch"]');
  await until(() => draft().fast === true, "Fast selection");
  click('.composer-thinking-tick:last-child');
  await until(() => draft().ultra === true, "Ultra selection");
  assert(draft().thinkingLevel !== "ultra", "Ultra must not become upstream reasoning");
  click('.mirrorcoding-group-option[aria-checked="true"]');
  await until(() => draft().ultra === true && draft().fast === true && group(), "same group preserves Ultra and Fast");
  click('.mirrorcoding-group-option:nth-child(2)');
  await until(() => draft().providerId === "beta", "group switch");
  assert(group() && !draft().ultra && !draft().fast, "stay on group page; reset Ultra/Fast on switch");
  click('.composer-thinking-tick:nth-child(2)');
  await until(() => draft().thinkingLevel === "low", "reasoning applies to chosen group");
  click(".composer-model-thinking-chip");
  await until(() => !menu(), "close");
  click(".composer-model-thinking-chip");
  await until(() => group(), "reopen groups");
  assert(document.querySelector('.mirrorcoding-group-option[aria-checked="true"]')?.textContent?.includes("Beta"), "selected group retained");
  click(".composer-menu-back");
  await until(() => Boolean(document.querySelector(".composer-model-search")), "back to models");
  assert(!document.querySelector(".composer-thinking-range"), "all-model page cannot change previous MC model");
  assert(document.querySelectorAll(".composer-model-rail-item").length === 2, "one MC source plus regular provider");
  const rows = Array.from(document.querySelectorAll<HTMLButtonElement>(".composer-model-option"));
  assert(rows.length === 2, "same model appears once across MC groups");
  rows.find(row => row.textContent?.includes("model-b"))!.click();
  await until(() => group(), "browse second model");
  assert(!document.querySelector(".composer-thinking-range"), "browsing model B does not edit model A");
  assert(draft().modelId === "model-a", "browsing does not select a group implicitly");
  click(".mirrorcoding-group-option:nth-child(2)");
  await until(() => draft().modelId === "model-b" && Boolean(document.querySelector(".composer-thinking-range")), "choose group then reasoning");
  assert(draft().thinkingLevel === "high", "new model default");
  click(".composer-thinking-tick:nth-child(2)");
  await until(() => draft().thinkingLevel === "low", "choose low");
  click('.mirrorcoding-group-option[aria-checked="true"]');
  await frame();
  assert(draft().thinkingLevel === "low", "draft reselect preserves manual level");
  return { ok: true, model: draft().modelId, group: draft().providerId, thinking: draft().thinkingLevel };
};

globalThis.pickerRefreshProbe = async (failure: boolean) => {
  window.dispatchEvent(new Event("focus"));
  await until(() => failure ? Boolean(document.querySelector('[data-status="error"]')) : Boolean(document.querySelector('.mirrorcoding-group-option:first-child .mirrorcoding-group-availability-point:last-child[data-quality="unavailable"]')), "refresh reflects server response");
  if (failure) assert(!document.querySelector('[data-quality="available"]'), "failed refresh clears old success");
  assert(group(), "observations cannot block group selection");
};
globalThis.pickerVisual = async (locale: string, theme: string) => {
  await i18n.changeLanguage(locale);
  document.documentElement.dataset.theme = theme;
  await frame(); await frame();
  await Promise.allSettled(document.getAnimations().filter(animation => Number.isFinite(animation.effect?.getComputedTiming().endTime)).map(animation => animation.finished));
  await frame();
  const box = document.querySelector(".composer-model-menu")!.getBoundingClientRect();
  assert(box.left >= 0 && box.right <= innerWidth && box.bottom <= innerHeight, "menu stays in viewport");
  const options = document.querySelector(".composer-model-options")!.getBoundingClientRect();
  const list = document.querySelector(".composer-model-list")!.getBoundingClientRect();
  assert(options.top >= list.bottom && options.bottom <= box.bottom, "model options stay below group cards and inside menu");
  const range = document.querySelector(".composer-thinking-range")!.getBoundingClientRect();
  assert(range.width > 200 && range.height >= 20, "reasoning slider remains visible and usable");
  const metrics = document.querySelector(".mirrorcoding-group-metrics")!.getBoundingClientRect();
  const strip = document.querySelector(".mirrorcoding-group-availability")!.getBoundingClientRect();
  assert(strip.top >= metrics.bottom && strip.width > 250, "availability strip sits below all three metrics");
  const bar = document.querySelector(".mirrorcoding-group-availability-point")!.getBoundingClientRect();
  assert(bar.width <= 5 && bar.height === 12, "availability uses slim compact bars");
  const foreground = getComputedStyle(document.querySelector(".mirrorcoding-group-metrics b")!).color;
  assert(getComputedStyle(document.querySelector(".composer-menu-back")!).color === foreground, "back label follows theme foreground");
  assert(getComputedStyle(document.querySelector(".composer-thinking-tick.active")!).color === foreground, "selected reasoning follows theme foreground");
  assert(getComputedStyle(document.querySelector(".composer-fast-setting .composer-menu-entry")!).color === foreground, "Fast label follows theme foreground");
  return { left: box.left, top: box.top, width: box.width, height: box.height };
};
