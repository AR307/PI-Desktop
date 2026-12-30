import { AccountBenefitsControl } from "../../account/AccountBenefits";
import { ModelSwitchIndicator } from "./ModelSwitchIndicator";
import type { Dispatch, SetStateAction } from "react";
import type { TFunction } from "i18next";
import {
  keybindingDisplayParts,
  type ExpertBaseModePolicy,
  type Mode,
  type PermissionMode,
  type SessionExpertBinding,
  type ShortcutPlatform,
  type SessionThinkingLevel,
  type PluginComposerTransformMeta,
} from "@pi-desktop/shared";
import { type AppState, useAppStore } from "../../../stores/app-store";
import { ComposerModePicker } from "./ComposerModePicker";
import { ComposerPlusMenu } from "./ComposerPlusMenu";
import { ComposerExpertPicker } from "../../experts/ComposerExpertPicker";
import { useExpertsStore } from "../../experts/experts-store";
import { modeErrorMessage } from "../../modes/mode-run-model";
import { ComposerPermissionPicker } from "./ComposerPermissionPicker";
import { ContextUsageInspector } from "../../../components/ContextUsageInspector";
import { composerContextUsage, resolveContextCapacity } from "../../../lib/context-usage";
import { ComposerControlSlots } from "./ComposerControlSlots";
import { TooltipButton } from "../../../components/ui";
import {
  IconArrowUp,
  IconCamera,
  IconSparkles,
  IconStop,
  IconUndo2,
} from "../../../components/icons";
import { type ComposerMode } from "./ComposerModePicker";
import { isSubagentRunning } from "../../../lib/subagent-live";
import type { ComposerTaskKind } from "./task-chip";
import { LiveVoiceControls } from "../../voice/live/LiveVoiceControls";
import { DictationButton } from "../../voice/DictationButton";
import { ComputerUseIndicator } from "../../computer-use/ComputerUseIndicator";
import { ComposerModelPicker } from "./ComposerModelPicker";
import type { ComposerTask } from "./model";
import type { useComposerModelMenu } from "./hooks/useComposerModelMenu";
import { useLiveSubagentsPassive, useLiveSubagentsStore } from "../subagents/live-subagents-store";

type ModelMenuController = ReturnType<typeof useComposerModelMenu>;
type ContextUsage = Parameters<typeof ContextUsageInspector>[0];

export type ComposerToolbarProps = {
  t: TFunction;
  mode: Mode;
  task: ComposerTask;
  planningLive: boolean;
  providerId?: string;
  modelId?: string;
  thinkingLevel: SessionThinkingLevel;
  composerPermissionMode: Exclude<PermissionMode, "inherit">;
  plusOpen: boolean;
  setPlusOpen: Dispatch<SetStateAction<boolean>>;
  activeTaskKind: ComposerTaskKind | null;
  sessionTaskKind?: ComposerTaskKind | null;
  onToggleTaskChip: (taskKind: ComposerTaskKind) => void;
  modeOpen: boolean;
  setModeOpen: Dispatch<SetStateAction<boolean>>;
  permissionOpen: boolean;
  setPermissionOpen: Dispatch<SetStateAction<boolean>>;
  controlsBlocked: boolean;
  localToolsAllowed?: boolean;
  globalComposerControlsAllowed?: boolean;
  attachmentsAllowed?: boolean;
  stopAllowed?: boolean;
  pasting: boolean;
  pickAndAttach: () => Promise<void>;
  captureAndAttach: () => Promise<void>;
  insertDictation?: (text: string) => void;
  configureActiveSession: AppState["configureActiveSession"];
  showToast: AppState["showToast"];
  modelMenu: ModelMenuController;
  modelLabel: string;
  thinkingLabel: string;
  /** The selected model asks for OpenAI's priority tier (ADR 0334). */
  modelFastMode?: boolean;
  contextUsage: ContextUsage | null;
  value: string;
  modelReady: boolean;
  revisingPlan?: boolean;
  sendBlocked: boolean;
  composerTransforms: PluginComposerTransformMeta[];
  activeTransformKey: string | null;
  undoTransform: PluginComposerTransformMeta | null;
  runComposerTransform: (transform: PluginComposerTransformMeta) => Promise<void>;
  undoComposerTransform: () => void;
  runActive: boolean;
  hasDraftContent: boolean;
  abort: AppState["abort"];
  submit: () => Promise<void>;
  onModeChange: (mode: ComposerMode) => Promise<void>;
  modeBlocked: boolean;
  workSessionId?: string;
  workSessionLabel?: string;
  boundExpert?: SessionExpertBinding | null;
  allowedBaseModes?: ExpertBaseModePolicy | null;
  projectPath?: string | null;
  remoteWorkspace?: boolean;
};

/** Composer controls: mode, permission, model, plugin actions, and send/stop. */
export function ComposerToolbar({
  t,
  mode,
  task,
  planningLive,
  providerId,
  modelId,
  thinkingLevel,
  composerPermissionMode,
  plusOpen,
  setPlusOpen,
  activeTaskKind,
  sessionTaskKind,
  onToggleTaskChip,
  modeOpen,
  setModeOpen,
  permissionOpen,
  setPermissionOpen,
  controlsBlocked,
  localToolsAllowed = true,
  globalComposerControlsAllowed = true,
  attachmentsAllowed = true,
  stopAllowed = true,
  pasting,
  pickAndAttach,
  captureAndAttach,
  insertDictation,
  configureActiveSession,
  showToast,
  modelMenu,
  modelLabel,
  thinkingLabel,
  modelFastMode = false,
  contextUsage,
  value,
  modelReady,
  revisingPlan,
  sendBlocked,
  composerTransforms,
  activeTransformKey,
  undoTransform,
  runComposerTransform,
  undoComposerTransform,
  runActive,
  hasDraftContent,
  abort,
  submit,
  onModeChange,
  modeBlocked,
  workSessionId,
  boundExpert,
  allowedBaseModes,
  projectPath,
  remoteWorkspace,
}: ComposerToolbarProps) {
  const platform = (window.piDesktop?.platform ?? "darwin") as ShortcutPlatform;
  const steeringShortcut = keybindingDisplayParts("Alt+Enter", platform).join("+");
  const live = useAppStore(state => state.liveContextWindows);
  const capped = useAppStore(state => resolveContextCapacity(providerId, modelId, state.providerModels, state.providers, live)?.capped ?? false);
  const strategy = useAppStore(state => state.settings?.contextStrategy);
  const enabled = useAppStore(state => state.settings?.contextCompaction?.enabled);
  const commit = useAppStore(state => state.setModelContextPercent);
  const toolbar = (
    <div className="composer-toolbar">
      <div className="composer-left">
        <ComposerPlusMenu
          t={t}
          open={plusOpen}
          setOpen={setPlusOpen}
          controlsBlocked={controlsBlocked}
          attachmentsAllowed={attachmentsAllowed}
          pasting={pasting}
          runActive={runActive}
          sessionId={workSessionId}
          projectPath={projectPath}
          remoteWorkspace={remoteWorkspace}
          activeTaskKind={activeTaskKind}
          sessionTaskKind={sessionTaskKind}
          onCloseOtherMenus={() => {
            modelMenu.setOpen(false);
            setModeOpen(false);
            setPermissionOpen(false);
          }}
          onUploadFiles={pickAndAttach}
          onToggleTaskChip={onToggleTaskChip}
        />
        <TooltipButton
          type="button"
          className="icon-btn icon-btn-square"
          tooltip={t("chat.screenshot")}
          ariaLabel={t("chat.screenshot")}
          disabled={controlsBlocked || pasting || !attachmentsAllowed}
          onClick={() => {
            setPermissionOpen(false);
            modelMenu.setOpen(false);
            setModeOpen(false);
            void captureAndAttach();
          }}
        >
          <IconCamera size={15} aria-hidden="true" />
        </TooltipButton>
        {task === "chat" && localToolsAllowed && globalComposerControlsAllowed && (
          <>
            {insertDictation && <DictationButton key={workSessionId} t={t} insert={insertDictation} />}
            <LiveVoiceControls t={t} workSessionId={workSessionId} />
            <ComputerUseIndicator sessionId={workSessionId ?? null} abort={(sessionId) => abort("turn", sessionId)} />
          </>
        )}
        <ComposerModePicker
          t={t}
          mode={task === "image" ? "image" : mode}
          planningLive={planningLive}
          open={modeOpen}
          setOpen={setModeOpen}
          controlsBlocked={controlsBlocked || runActive || modeBlocked}
          allowedBaseModes={allowedBaseModes}
          onCloseOtherMenus={() => {
            modelMenu.setOpen(false);
            setPlusOpen(false);
            setPermissionOpen(false);
          }}
          onSelect={async (next) => {
            if (!workSessionId && next !== "image") useExpertsStore.getState().setDraftBaseMode(next);
            await onModeChange(next);
          }}
        />
        {task === "chat" ? <ComposerPermissionPicker t={t} mode={mode}
          composerPermissionMode={composerPermissionMode}
          permissionOpen={permissionOpen} setPermissionOpen={setPermissionOpen}
          controlsBlocked={controlsBlocked}
          onCloseOtherMenus={() => {
            modelMenu.setOpen(false);
            setPlusOpen(false);
            setModeOpen(false);
          }}
          onSelect={async (candidate) => {
                try {
                  await configureActiveSession({
                    mode,
                    providerId,
                    modelId,
                    thinkingLevel,
                    permissionMode: candidate,
                  });
                } catch (error) {
                  showToast(error instanceof Error ? error.message : String(error), {
                    variant: "error",
                  });
                }
          }} /> : null}
        <ComposerExpertPicker
          t={t}
          sessionId={workSessionId}
          boundExpert={boundExpert}
          projectPath={projectPath}
          remoteWorkspace={remoteWorkspace}
          controlsBlocked={controlsBlocked}
        />
        {localToolsAllowed && globalComposerControlsAllowed ? <ComposerControlSlots side="left" /> : null}
      </div>

      <div className="composer-right">
        {localToolsAllowed && globalComposerControlsAllowed ? <ComposerControlSlots side="right" /> : null}
        {task === "chat" && contextUsage ? <ContextUsageInspector {...contextUsage} /> : null}
        <AccountBenefitsControl onOpen={() => { modelMenu.setOpen(false); setPermissionOpen(false); }} />
        <ModelSwitchIndicator sessionId={workSessionId} />
        <ComposerModelPicker
          contextScrub={{ capped, strategy, enabled, live, commit, used: contextUsage ? composerContextUsage(contextUsage).usedTokens : 0 }}
          t={t}
          controller={modelMenu}
          modelLabel={modelLabel}
          thinkingLabel={thinkingLabel}
          fastMode={modelFastMode}
          thinkingLevel={thinkingLevel}
          selectedProviderId={task === "image" ? modelMenu.selectedImage?.providerId : providerId}
          selectedModelId={task === "image" ? modelMenu.selectedImage?.modelId : modelId}
          controlsBlocked={controlsBlocked}
          onCloseOtherMenus={() => {
            setPlusOpen(false);
            setPermissionOpen(false);
          }}
          onOpenModelSettings={() => useAppStore.getState().setSettingsTab("agent")}
        />
        {task === "chat" && composerTransforms.map((transform) => {
          const key = `${transform.pluginId}/${transform.id}`;
          const isActive = activeTransformKey === key;
          return (
          <TooltipButton
            key={key}
            type="button"
            className={`icon-btn icon-btn-square composer-plugin-transform-btn${isActive ? " is-loading" : ""}`}
            tooltip={transform.title}
            ariaLabel={transform.title}
            aria-busy={isActive}
            disabled={
              !value.trim() ||
              value.trim().startsWith("/") ||
              controlsBlocked ||
              sendBlocked ||
              pasting ||
              activeTransformKey !== null
            }
            onClick={() => void runComposerTransform(transform)}
          >
            {isActive ? <span className="tool-spinner" aria-hidden="true" /> : <IconSparkles size={15} aria-hidden="true" />}
          </TooltipButton>
          );
        })}
        {task === "chat" && undoTransform ? (
          <TooltipButton
            type="button"
            className="icon-btn icon-btn-square composer-plugin-transform-undo"
            tooltip={undoTransform.undoTitle}
            ariaLabel={undoTransform.undoTitle}
            disabled={controlsBlocked}
            onClick={undoComposerTransform}
          >
            <IconUndo2 size={15} aria-hidden="true" />
          </TooltipButton>
        ) : null}
        <StopAllButton
          t={t}
          sessionId={workSessionId}
          stopAllowed={stopAllowed}
          abort={abort}
          showToast={showToast}
        />
        {runActive && (task === "image" || !hasDraftContent) ? (
          <TooltipButton
            type="button"
            className="stop-btn"
            tooltip={t("chat.stopGenerating")}
            ariaLabel={t("chat.stopGenerating")}
            disabled={!stopAllowed}
            onClick={() => void abort("turn").catch((error) => {
              showToast(error instanceof Error ? error.message : String(error), { variant: "error" });
            })}
          >
            <IconStop size={14} />
          </TooltipButton>
        ) : revisingPlan ? (
          <TooltipButton
            type="button"
            className="btn btn-primary composer-plan-revision"
            tooltip={t("plan.sendRevision")}
            data-testid="send-plan-revision"
            disabled={!hasDraftContent || sendBlocked || !modelReady}
            onClick={() => void submit()}
          >
            <span>{t("plan.sendRevision")}</span>
            <IconArrowUp size={16} aria-hidden="true" />
          </TooltipButton>
        ) : (
          <TooltipButton
            type="button"
            className="send-btn"
            ariaLabel={modelReady ? t("chat.send") : t("settings.addProvider")}
            tooltip={
              runActive
                ? t("chat.sendWhileRunning", { shortcut: steeringShortcut })
                : modelReady
                  ? t("chat.send")
                  : t("settings.addProvider")
            }
            disabled={
              !hasDraftContent ||
              sendBlocked ||
              (!modelReady && !value.trim().startsWith("/"))
            }
            onClick={() => void submit()}
          >
            <IconArrowUp size={15} />
          </TooltipButton>
        )}
      </div>
    </div>
  );

  return (
    <>
      {localToolsAllowed ? (
        <ComputerUseIndicator sessionId={workSessionId ?? null} abort={() => abort()} />
      ) : null}
      {toolbar}
    </>
  );
}

function StopAllButton({
  t,
  sessionId,
  stopAllowed,
  abort,
  showToast,
}: {
  t: TFunction;
  sessionId?: string;
  stopAllowed?: boolean;
  abort: AppState["abort"];
  showToast: AppState["showToast"];
}) {
  const liveSubagents = useLiveSubagentsPassive(sessionId);
  const runningSubagents = liveSubagents.filter(isSubagentRunning).length;
  const runningBash = useLiveSubagentsStore((state) =>
    sessionId ? (state.runningBashBySession[sessionId] ?? 0) : 0,
  );
  const backgroundCount = runningSubagents + runningBash;
  if (backgroundCount === 0) return null;

  return (
    <TooltipButton
      type="button"
      className="composer-stop-all-btn"
      tooltip={t("chat.stopAllTooltip")}
      ariaLabel={t("chat.stopAll")}
      disabled={!stopAllowed}
      onClick={() =>
        void abort("all").catch((error) => {
          showToast(error instanceof Error ? error.message : String(error), { variant: "error" });
        })
      }
    >
      <IconStop size={12} aria-hidden="true" />
      <span>{t("chat.stopAll")}</span>
    </TooltipButton>
  );
}
