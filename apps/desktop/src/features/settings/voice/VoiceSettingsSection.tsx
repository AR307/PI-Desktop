import type { ComponentProps } from "react";
import { DictationModels } from "../../voice/DictationModels";
import { LiveVoiceSettings } from "./LiveVoiceSettings";

export function VoiceSettingsSection(props: ComponentProps<typeof LiveVoiceSettings>) {
  return (
    <div className="settings-stack voice-settings">
      <DictationModels t={props.t} />
      <LiveVoiceSettings {...props} />
    </div>
  );
}
