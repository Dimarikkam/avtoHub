"use client";

import { useFavoritesStore } from "@/store/favorites-store";
import { ProfileSubpage } from "@/features/profile/ui/profile-subpage";
import { EmptyState } from "@/shared/ui/empty-state";
import { Heart } from "lucide-react";

export default function FavoritesPage() {
  const favorites = useFavoritesStore((s) => s.items);

  return (
    <ProfileSubpage title="Избранное" subtitle={`${favorites.length} элементов`}>
      {favorites.length === 0 ? (
        <EmptyState icon={Heart} title="Пусто" description="Добавляйте товары и сервисы в избранное" />
      ) : (
        <p className="text-sm text-muted-foreground">
          Откройте каталог или сервисы, чтобы добавить в избранное.
        </p>
      )}
    </ProfileSubpage>
  );
}
