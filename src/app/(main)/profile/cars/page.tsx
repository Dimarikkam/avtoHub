"use client";

import { ProfileSubpage } from "@/features/profile/ui/profile-subpage";
import { EmptyState } from "@/shared/ui/empty-state";
import { Car } from "lucide-react";

export default function CarsPage() {
  return (
    <ProfileSubpage title="Мои автомобили" subtitle="Управление авто">
      <EmptyState
        icon={Car}
        title="Нет автомобилей"
        description="Добавьте автомобиль в профиле для записи в сервис"
      />
    </ProfileSubpage>
  );
}
