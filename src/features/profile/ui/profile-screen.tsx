"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  Bell,
  Car,
  CreditCard,
  Headphones,
  Heart,
  LogOut,
  MapPin,
  Package,
  Pencil,
  Settings,
  User,
} from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/shared/ui/avatar";
import { Button } from "@/shared/ui/button";
import { Card } from "@/shared/ui/card";
import { useAuthStore } from "@/store/auth-store";
import { useFavoritesStore } from "@/store/favorites-store";
import { useNotificationsStore } from "@/store/notifications-store";
import { useOrdersStore } from "@/store/orders-store";
import { useAppointmentsStore } from "@/store/appointments-store";
import { iosSpring } from "@/shared/ui/motion";
import { ProfileMenuItem } from "./profile-menu-item";
import { ProfileEditSheet } from "./profile-edit-sheet";

export function ProfileScreen() {
  const router = useRouter();
  const { user, isAuthenticated, loginDemo, logout } = useAuthStore();
  const favoritesCount = useFavoritesStore((s) => s.items.length);
  const unreadNotifications = useNotificationsStore((s) => s.unreadCount());
  const ordersCount = useOrdersStore((s) => s.orders.length);
  const appointmentsCount = useAppointmentsStore((s) => s.appointments.length);

  const [editOpen, setEditOpen] = useState(false);

  const handleLogout = () => {
    logout();
    router.push("/");
  };

  if (!isAuthenticated || !user) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={iosSpring}
          className="mb-4 flex h-20 w-20 items-center justify-center rounded-2xl bg-primary/10"
        >
          <User className="h-10 w-10 text-primary" />
        </motion.div>
        <h1 className="mb-2 text-2xl font-bold">Личный кабинет</h1>
        <p className="mb-6 max-w-sm text-muted-foreground">
          Войдите, чтобы управлять заказами, автомобилями и записями в сервис
        </p>
        <div className="flex flex-col gap-2 w-full max-w-xs">
          <Button asChild>
            <Link href="/auth/login">Войти</Link>
          </Button>
          <Button variant="outline" onClick={loginDemo}>
            Демо-вход
          </Button>
        </div>
      </div>
    );
  }

  const initials = user.full_name
    ?.split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase() ?? "AH";

  return (
    <div className="space-y-6 pb-8 max-w-lg mx-auto md:max-w-xl">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={iosSpring}
      >
        <Card className="relative overflow-hidden border-0 p-0">
          <div className="bg-gradient-to-br from-primary to-blue-600 px-5 pt-6 pb-16" />
          <div className="relative -mt-12 px-5 pb-5">
            <div className="flex items-end gap-4">
              <div className="relative">
                <Avatar className="h-20 w-20 ring-4 ring-white">
                  {user.avatar_url ? (
                    <AvatarImage src={user.avatar_url} alt={user.full_name ?? ""} />
                  ) : null}
                  <AvatarFallback className="text-xl">{initials}</AvatarFallback>
                </Avatar>
                <button
                  type="button"
                  onClick={() => setEditOpen(true)}
                  className="absolute bottom-0 right-0 flex h-8 w-8 items-center justify-center rounded-full bg-white shadow-ios ios-press"
                  aria-label="Редактировать профиль"
                >
                  <Pencil className="h-4 w-4 text-primary" />
                </button>
              </div>
              <div className="min-w-0 flex-1 pb-1">
                <h1 className="text-xl font-bold truncate">{user.full_name}</h1>
                <p className="text-sm text-muted-foreground truncate">{user.email}</p>
                {user.phone && (
                  <p className="text-sm text-muted-foreground">{user.phone}</p>
                )}
              </div>
            </div>

            <div className="mt-4 grid grid-cols-3 gap-2">
              <StatChip label="Заказы" value={ordersCount} />
              <StatChip label="Избранное" value={favoritesCount} />
              <StatChip label="Записи" value={appointmentsCount} />
            </div>
          </div>
        </Card>
      </motion.div>

      <section>
        <p className="mb-2 px-1 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          Аккаунт
        </p>
        <div className="space-y-2">
          <ProfileMenuItem
            href="#"
            label="Личные данные"
            subtitle={user.email}
            icon={User}
            onClick={() => setEditOpen(true)}
          />
          <ProfileMenuItem
            href="/profile/cars"
            label="Мои автомобили"
            subtitle="Управление"
            icon={Car}
          />
          <ProfileMenuItem href="/profile/addresses" label="Адреса" icon={MapPin} />
          <ProfileMenuItem href="/profile/payment" label="Способы оплаты" icon={CreditCard} />
        </div>
      </section>

      <section>
        <p className="mb-2 px-1 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          Активность
        </p>
        <div className="space-y-2">
          <ProfileMenuItem
            href="/orders"
            label="История заказов"
            icon={Package}
            badge={ordersCount > 0 ? ordersCount : undefined}
          />
          <ProfileMenuItem
            href="/profile/favorites"
            label="Избранное"
            icon={Heart}
            badge={favoritesCount > 0 ? favoritesCount : undefined}
          />
        </div>
      </section>

      <section>
        <p className="mb-2 px-1 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          Приложение
        </p>
        <div className="space-y-2">
          <ProfileMenuItem
            href="/notifications"
            label="Уведомления"
            icon={Bell}
            badge={unreadNotifications > 0 ? unreadNotifications : undefined}
          />
          <ProfileMenuItem href="/profile/integrations" label="Интеграция 1С" icon={Settings} />
          <ProfileMenuItem href="/profile/settings" label="Настройки" icon={Settings} />
          <ProfileMenuItem href="/profile/support" label="Поддержка" icon={Headphones} />
        </div>
      </section>

      <Button
        variant="outline"
        className="w-full text-destructive border-destructive/20 hover:bg-red-50"
        onClick={handleLogout}
      >
        <LogOut className="h-4 w-4" />
        Выйти
      </Button>

      <ProfileEditSheet open={editOpen} onOpenChange={setEditOpen} user={user} />
    </div>
  );
}

function StatChip({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-xl bg-[#F2F2F7] px-3 py-2.5 text-center">
      <p className="text-lg font-bold text-primary">{value}</p>
      <p className="text-[10px] font-medium text-muted-foreground uppercase tracking-wide">
        {label}
      </p>
    </div>
  );
}
