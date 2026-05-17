"use client";

import { MapPin, Star } from "lucide-react";
import { Badge } from "@/shared/ui/badge";
import { Button } from "@/shared/ui/button";
import { Card } from "@/shared/ui/card";
import { ProfileSubpage } from "@/features/profile/ui/profile-subpage";
import { useProfileStore } from "@/store/profile-store";
import { cn } from "@/shared/lib/utils";

export default function ProfileAddressesPage() {
  const { addresses, setDefaultAddress } = useProfileStore();

  return (
    <ProfileSubpage title="Адреса" subtitle="Адреса доставки">
      <div className="space-y-3">
        {addresses.map((addr) => (
          <Card
            key={addr.id}
            className={cn(
              "p-4 cursor-pointer ios-press transition-all",
              addr.is_default && "ring-2 ring-primary/20 border-primary/30"
            )}
            onClick={() => setDefaultAddress(addr.id)}
          >
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10">
                <MapPin className="h-5 w-5 text-primary" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <p className="font-semibold">{addr.label}</p>
                  {addr.is_default && (
                    <Badge variant="default" className="text-[10px]">
                      По умолчанию
                    </Badge>
                  )}
                </div>
                <p className="text-sm text-muted-foreground mt-1">
                  {addr.city}, {addr.address}
                </p>
              </div>
              {addr.is_default && <Star className="h-4 w-4 fill-amber-400 text-amber-400 shrink-0" />}
            </div>
          </Card>
        ))}
      </div>
      <Button variant="outline" className="w-full" disabled>
        Добавить адрес
      </Button>
    </ProfileSubpage>
  );
}
