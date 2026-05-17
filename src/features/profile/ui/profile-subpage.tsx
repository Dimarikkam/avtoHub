"use client";

import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";

interface ProfileSubpageProps {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}

export function ProfileSubpage({ title, subtitle, children }: ProfileSubpageProps) {
  const router = useRouter();

  return (
    <div className="space-y-5 max-w-lg mx-auto md:max-w-xl">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => router.back()}
          className="flex h-10 w-10 items-center justify-center rounded-full bg-white shadow-ios ios-press"
        >
          <ArrowLeft className="h-5 w-5" />
        </button>
        <div>
          <h1 className="text-xl font-bold">{title}</h1>
          {subtitle && <p className="text-sm text-muted-foreground">{subtitle}</p>}
        </div>
      </div>
      {children}
    </div>
  );
}
