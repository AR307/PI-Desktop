import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Check, Shield } from "lucide-react";
import type { RacpPermissionMode } from "@pi-desktop/shared";
import type { MobileController } from "../../state/controller";
import { Surface } from "../../ui/Sheet";

export const permissionLabel = { ask: "permissionAsk", "accept-edits": "permissionEdits", auto: "permissionAuto" } as const;
const choices: RacpPermissionMode[] = ["ask", "accept-edits", "auto"];

export function PermissionSheet({ open, close, controller, current, disabled }: {
  open: boolean; close(): void; controller: MobileController; current: RacpPermissionMode; disabled: boolean;
}) {
  const { t } = useTranslation("translation", { keyPrefix: "mobile" });
  const [selected, setSelected] = useState(current);
  const [saving, setSaving] = useState(false);
  useEffect(() => { if (open) setSelected(current); }, [open, current]);
  const apply = async () => {
    setSaving(true);
    try { if (await controller.configure({ permissionMode: selected })) close(); }
    finally { setSaving(false); }
  };
  return <Surface open={open} title={t("permissionLevel")} onClose={close} footer={<div className="surface-actions">
    <button type="button" onClick={close}>{t("cancel")}</button>
    <button type="button" className="button-primary" disabled={disabled || saving} onClick={() => void apply()}>{t(saving ? "working" : "apply")}</button>
  </div>}>
    <div className="mode-options" role="radiogroup" aria-label={t("permissionLevel")}>{choices.map((mode) => <button
      key={mode} type="button" role="radio" aria-checked={selected === mode} disabled={disabled || saving}
      className={`mode-option ${selected === mode ? "selected" : ""}`} onClick={() => setSelected(mode)}>
      <span className="mode-icon"><Shield size={19}/></span>
      <span><strong>{t(permissionLabel[mode])}</strong><small>{t(`${permissionLabel[mode]}Hint`)}</small></span>
      {selected === mode && <Check size={18}/>}
    </button>)}</div>
  </Surface>;
}
