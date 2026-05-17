"use client";

import { use, useEffect, useState } from "react";
import { notFound } from "next/navigation";
import { ServiceBookingScreen } from "@/features/services/ui/service-booking-screen";
import { fetchServiceById } from "@/lib/api-services";
import type { AutoService } from "@/types";

export default function BookServicePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const [service, setService] = useState<AutoService | null>(null);

  useEffect(() => {
    void fetchServiceById(id).then(setService);
  }, [id]);

  if (service === null) {
    return <p className="p-8 text-center text-muted-foreground">Загрузка…</p>;
  }
  if (!service) notFound();

  return <ServiceBookingScreen service={service} />;
}
