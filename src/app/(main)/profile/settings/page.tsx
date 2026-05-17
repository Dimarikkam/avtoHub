"use client";

import { ProfileSubpage } from "@/features/profile/ui/profile-subpage";
import { Card } from "@/shared/ui/card";
import { useProfileStore } from "@/store/profile-store";
import { cn } from "@/shared/lib/utils";

function SettingToggle({
  label,
  description,
  checked,
  onChange,
}: {
  label: string;
  description?: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <button
      type="button"
      onClick={() => onChange(!checked)}
      className="flex w-full items-center justify-between gap-3 py-3 text-left"
    >
      <div>
        <p className="font-medium text-[15px]">{label}</p>
        {description && <p className="text-xs text-muted-foreground mt-0.5">{description}</p>}
      </div>
      <div
        className={cn(
          "relative h-7 w-12 shrink-0 rounded-full transition-colors",
          checked ? "bg-primary" : "bg-[#E5E5EA]"
        )}
      >
        <span
          className={cn(
            "absolute top-0.5 h-6 w-6 rounded-full bg-white shadow-ios transition-transform",
            checked ? "translate-x-5" : "translate-x-0.5"
          )}
        />
      </div>
    </button>
  );
}

export default function ProfileSettingsPage() {
  const { settings, setSettings } = useProfileStore();

  return (
    <ProfileSubpage title="Настройки" subtitle="Уведомления и интерфейс">
      <Card className="divide-y divide-[#F2F2F7] px-4">
        <SettingToggle
          label="Push-уведомления"
          description="Статусы заказов и записей"
          checked={settings.pushEnabled}
          onChange={(v) => setSettings({ pushEnabled: v })}
        />
        <SettingToggle
          label="Email-рассылка"
          description="Акции и спецпредложения"
          checked={settings.emailEnabled}
          onChange={(v) => setSettings({ emailEnabled: v })}
        />
        <SettingToggle
          label="SMS-уведомления"
          checked={settings.smsEnabled}
          onChange={(v) => setSettings({ smsEnabled: v })}
        />
        <SettingToggle
          label="Тёмная тема"
          description="Скоро"
          checked={settings.darkMode}
          onChange={(v) => setSettings({ darkMode: v })}
        />
      </Card>

      <Card className="mt-4 p-4">
        <p className="text-sm text-muted-foreground">
          Версия приложения <span className="font-medium text-foreground">1.0.0</span>
        </p>
        <p className="text-xs text-muted-foreground mt-1">AutoHub · демо-сборка</p>
      </Card>
    </ProfileSubpage>
  );
}
