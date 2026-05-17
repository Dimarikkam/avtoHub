"use client";

import { Home, Package, Search, User, Wrench } from "lucide-react";
import { BottomNavigation } from "@/shared/ui/bottom-navigation";
const navItems = [
  { href: "/", label: "Главная", icon: Home },
  { href: "/catalog", label: "Каталог", icon: Package },
  { href: "/search", label: "Поиск", icon: Search },
  { href: "/services", label: "Сервисы", icon: Wrench },
  { href: "/profile", label: "Профиль", icon: User },
];

export function BottomNav() {
  return <BottomNavigation items={navItems} />;
}
