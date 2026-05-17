"use client";

import { Mail, MessageCircle, Phone } from "lucide-react";
import { Button } from "@/shared/ui/button";
import { Card } from "@/shared/ui/card";
import { ProfileSubpage } from "@/features/profile/ui/profile-subpage";

const channels = [
  {
    icon: MessageCircle,
    title: "Чат поддержки",
    description: "Ответ за 5–15 минут",
    action: "Открыть чат",
  },
  {
    icon: Phone,
    title: "Телефон",
    description: "+7 (800) 555-35-35",
    action: "Позвонить",
    href: "tel:+78005553535",
  },
  {
    icon: Mail,
    title: "Email",
    description: "support@autohub.ru",
    action: "Написать",
    href: "mailto:support@autohub.ru",
  },
];

export default function ProfileSupportPage() {
  return (
    <ProfileSubpage title="Поддержка" subtitle="Мы на связи 24/7">
      <div className="space-y-3">
        {channels.map((ch) => (
          <Card key={ch.title} className="p-4">
            <div className="flex items-start gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10">
                <ch.icon className="h-5 w-5 text-primary" />
              </div>
              <div className="flex-1">
                <p className="font-semibold">{ch.title}</p>
                <p className="text-sm text-muted-foreground mt-0.5">{ch.description}</p>
                {ch.href ? (
                  <Button variant="link" className="h-auto p-0 mt-2" asChild>
                    <a href={ch.href}>{ch.action}</a>
                  </Button>
                ) : (
                  <Button variant="link" className="h-auto p-0 mt-2">
                    {ch.action}
                  </Button>
                )}
              </div>
            </div>
          </Card>
        ))}
      </div>

      <Card className="p-4 bg-primary/5 border-primary/20">
        <p className="text-sm font-medium text-primary">Частые вопросы</p>
        <ul className="mt-2 space-y-2 text-sm text-muted-foreground">
          <li>· Как отследить заказ?</li>
          <li>· Как изменить запись в сервис?</li>
          <li>· Как вернуть запчасть?</li>
        </ul>
      </Card>
    </ProfileSubpage>
  );
}
