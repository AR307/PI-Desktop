import { useEffect, useState } from "react";
import type { TFunction } from "i18next";
import type { DictationModel, VoiceInputSettings } from "@pi-desktop/shared";
import { Button } from "../../components/ui";
import { api } from "../../lib/api";
import { useAppStore } from "../../stores/app-store";
import { SettingsCard, SettingsRow } from "../settings/primitives";
import { voiceIpc } from "./voice-ipc";
import "../../styles/voice.css";

async function selectModel(modelId: string) {
  // Read the latest preferences after a potentially long download.
  const { settings } = useAppStore.getState();
  if (!settings) throw new Error("Settings unavailable");
  const voice: VoiceInputSettings = {
    deviceId: null, languages: ["zh", "en"], chineseVariant: "simplified",
    ...settings.voice, enabled: true, modelId,
  };
  await api.setSettings({ ...settings, voice });
  useAppStore.setState(s => s.settings ? { settings: { ...s.settings, voice } } : {});
}

export function DictationModels({ t, onSelected }: { t: TFunction; onSelected?: () => void }) {
  const selected = useAppStore(s => s.settings?.voice?.enabled ? s.settings.voice.modelId : "");
  const [models, setModels] = useState<DictationModel[]>([]);
  const [failed, setFailed] = useState(false);
  const [saving, setSaving] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const downloading = models.some(m => m.progress != null);

  useEffect(() => {
    let active = true;
    const reload = () => {
      void voiceIpc.getModels().then(next => {
        if (active) setModels(next);
      }).catch(() => {
        if (active) setFailed(true);
      });
    };
    reload();
    const unsubscribe = voiceIpc.onModelProgress(event => {
      if (event.finished) return reload();
      setModels(list => list.map(m => m.id === event.modelId ? { ...m, progress: event.progress } : m));
    });
    return () => { active = false; unsubscribe?.(); };
  }, [attempt]);

  async function choose(model: DictationModel) {
    setFailed(false);
    setSaving(true);
    try {
      if (!model.installed && !(await voiceIpc.downloadModel(model.id))) return;
      await selectModel(model.id);
      onSelected?.();
    } catch {
      setFailed(true);
    } finally {
      setSaving(false);
    }
  }

  return (
    <SettingsCard title={t("dictation.title")} caption={t("dictation.description")}>
      {!models.length && !failed && <div className="dictation-note" role="status">{t("common.loading")}</div>}
      {models.map(model => {
        const { id, name, recommended, sizeBytes, installed, progress } = model;
        return (
          <SettingsRow
            key={id}
            title={name}
            detail={<>{Math.round(sizeBytes / 1_000_000)} MB{recommended && <span className="dictation-recommended"> · {t("dictation.recommended")}</span>}</>}
          >
            {progress != null ? (
              <div className="dictation-progress">
                <span role="status">{Math.round(progress * 100)}%</span>
                <Button type="button" size="sm" onClick={() => void voiceIpc.cancelDownload(id).catch(() => setFailed(true))}>
                  {t("settings.voiceCancel")}
                </Button>
              </div>
            ) : installed && selected === id ? (
              <span className="dictation-selected">{t("dictation.selected")}</span>
            ) : (
              <Button type="button" size="sm" variant={recommended ? "primary" : "secondary"}
                disabled={saving || downloading} onClick={() => void choose(model)}>
                {installed ? t("dictation.use") : model.failed ? t("errors.action.retry") : t("settings.voiceModelDownload")}
              </Button>
            )}
          </SettingsRow>
        );
      })}
      {failed && (
        <div role="alert" className="dictation-note">
          {t("dictation.downloadFailed")}
          {!models.length && <Button type="button" size="sm" onClick={() => { setFailed(false); setAttempt(n => n + 1); }}>{t("errors.action.retry")}</Button>}
        </div>
      )}
    </SettingsCard>
  );
}
