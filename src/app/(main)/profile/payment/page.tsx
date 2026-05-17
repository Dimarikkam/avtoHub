"use client";

import { CreditCard, Smartphone, Star } from "lucide-react";
import { Badge } from "@/shared/ui/badge";
import { Button } from "@/shared/ui/button";
import { Card } from "@/shared/ui/card";
import { ProfileSubpage } from "@/features/profile/ui/profile-subpage";
import { useProfileStore } from "@/store/profile-store";
import { cn } from "@/shared/lib/utils";

export default function ProfilePaymentPage() {
  const { paymentMethods, setDefaultPayment } = useProfileStore();

  return (
    <ProfileSubpage title="Способы оплаты" subtitle="Сохранённые методы">
      <div className="space-y-3">
        {paymentMethods.map((pm) => (
          <Card
            key={pm.id}
            className={cn(
              "p-4 cursor-pointer ios-press transition-all",
              pm.is_default && "ring-2 ring-primary/20 border-primary/30"
            )}
            onClick={() => setDefaultPayment(pm.id)}
          >
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10">
                {pm.type === "card" ? (
                  <CreditCard className="h-5 w-5 text-primary" />
                ) : (
                  <Smartphone className="h-5 w-5 text-primary" />
                )}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-semibold">
                  {pm.label}
                  {pm.last4 && ` ·••• ${pm.last4}`}
                </p>
                {pm.is_default && (
                  <Badge variant="secondary" className="mt-1 text-[10px]">
                    Основной
                  </Badge>
                )}
              </div>
              {pm.is_default && <Star className="h-4 w-4 fill-amber-400 text-amber-400 shrink-0" />}
            </div>
          </Card>
        ))}
      </div>
      <Button variant="outline" className="w-full" disabled>
        Добавить карту
      </Button>
    </ProfileSubpage>
  );
}
