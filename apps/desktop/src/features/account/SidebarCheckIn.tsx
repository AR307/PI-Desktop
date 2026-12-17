import { useTranslation } from "react-i18next";
import { IconCircleCheck, IconCheck } from "../../components/icons";
import { TooltipButton } from "../../components/ui";
import { useAppStore } from "../../stores/app-store";
import { useAccountBenefits } from "./useAccountBenefits";

export function SidebarCheckIn() {
  const { t } = useTranslation();
  const { connected, state, refresh } = useAccountBenefits();
  const showToast = useAppStore((s) => s.showToast);
  if (!connected) return null;

  const { data } = state;
  const claimed = data?.checkIn.checkedIn;
  const blocked = data && (!data.checkIn.enabled || !data.checkInAllowed);
  const label = t(claimed ? "accountBenefits.checkedIn" : "accountBenefits.checkInAction");
  const reason = blocked ? t(data.checkIn.enabled
    ? "accountBenefits.permission_required" : "accountBenefits.checkInDisabled") : null;

  return (
    <TooltipButton
      type="button"
      data-nav="check-in"
      className={`footer-check-in${claimed ? " is-claimed" : ""}`}
      tooltip={reason ?? label}
      ariaLabel={label}
      disabled={claimed || state.status === "loading"}
      onClick={async () => {
        if (reason) return showToast(reason, { variant: "error" });
        const result = await refresh(!!data);
        if (result?.error) showToast(t(`accountBenefits.${result.error}`), { variant: "error" });
        else if (result?.data?.checkIn.checkedIn) showToast(t("accountBenefits.checkedIn"));
      }}
    >
      {claimed ? <IconCheck size={15} aria-hidden /> : <IconCircleCheck size={15} aria-hidden />}
      <span>{label}</span>
    </TooltipButton>
  );
}
