"use client";

import { use, useEffect, useState } from "react";
import { notFound } from "next/navigation";
import { ServiceDetailScreen } from "@/features/services/ui/service-detail-screen";
import { fetchServiceById } from "@/lib/api-services";
import type { AutoService } from "@/types";

export default function ServiceDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const [service, setService] = useState<AutoService | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    void fetchServiceById(id).then((s) => {
      setService(s);
      setLoading(false);
    });
  }, [id]);

  if (!loading && !service) notFound();
  if (!service) {
    return <p className="p-8 text-center text-muted-foreground">Загрузка…</p>;
  }

  return <ServiceDetailScreen service={service} />;
}
