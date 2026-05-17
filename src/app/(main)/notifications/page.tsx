"use client";

import Link from "next/link";
import { Bell, Calendar, Package } from "lucide-react";
import { Button } from "@/shared/ui/button";
import { Card } from "@/shared/ui/card";
import { EmptyState } from "@/shared/ui/empty-state";
import { cn, formatDate } from "@/shared/lib/utils";
import { useNotificationsStore } from "@/store/notifications-store";
import type { NotificationType } from "@/types";

const typeIcons: Record<NotificationType, typeof Bell> = {
  appointment: Calendar,
  order: Package,
  promo: Bell,
};

export default function NotificationsPage() {
  const { items, markRead, markAllRead, unreadCount } = useNotificationsStore();
  const unread = unreadCount();

  if (items.length === 0) {
    return (
      <div className="py-8">
        <EmptyState
          icon={Bell}
          title="Уведомления"
          description="Здесь будут акции, статусы заказов и напоминания о записи в сервис"
        />
        <div className="flex justify-center mt-4">
          <Button variant="outline" asChild>
            <Link href="/">На главную</Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Уведомления</h1>
          {unread > 0 && (
            <p className="text-sm text-muted-foreground">{unread} непрочитанных</p>
          )}
        </div>
        {unread > 0 && (
          <Button variant="ghost" size="sm" onClick={markAllRead}>
            Прочитать все
          </Button>
        )}
      </div>

      <div className="space-y-2">
        {items.map((item) => {
          const Icon = typeIcons[item.type];
          const content = (
            <Card
              className={cn(
                "flex items-start gap-3 p-4 transition-colors",
                !item.read && "bg-primary/5 border-primary/20"
              )}
              onClick={() => markRead(item.id)}
            >
              <div
                className={cn(
                  "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl",
                  item.type === "appointment" ? "bg-primary/10" : "bg-[#F2F2F7]"
                )}
              >
                <Icon className="h-5 w-5 text-primary" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-2">
                  <p className={cn("font-semibold text-sm", !item.read && "text-primary")}>
                    {item.title}
                  </p>
                  {!item.read && (
                    <span className="h-2 w-2 shrink-0 rounded-full bg-primary mt-1.5" />
                  )}
                </div>
                <p className="text-sm text-muted-foreground mt-0.5 leading-relaxed">{item.body}</p>
                <p className="text-xs text-muted-foreground mt-2">{formatDate(item.created_at)}</p>
              </div>
            </Card>
          );

          return item.href ? (
            <Link key={item.id} href={item.href} className="block">
              {content}
            </Link>
          ) : (
            <div key={item.id}>{content}</div>
          );
        })}
      </div>
    </div>
  );
}
