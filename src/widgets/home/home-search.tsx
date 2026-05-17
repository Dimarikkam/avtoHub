"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Car, Package, Search, Wrench } from "lucide-react";
import { cn } from "@/shared/lib/utils";
import { Button } from "@/shared/ui/button";
import { Input } from "@/shared/ui/input";
import { useSearchStore } from "@/store/search-store";

type SearchTab = "vin" | "parts" | "services";

const TABS: { id: SearchTab; label: string; icon: typeof Search; placeholder: string }[] = [
  { id: "vin", label: "VIN", icon: Car, placeholder: "Введите VIN-код автомобиля" },
  { id: "parts", label: "Запчасти", icon: Package, placeholder: "Название, артикул, бренд..." },
  { id: "services", label: "Услуги", icon: Wrench, placeholder: "Название сервиса или услуги..." },
];

export function HomeSearch() {
  const router = useRouter();
  const setQuery = useSearchStore((s) => s.setQuery);
  const [activeTab, setActiveTab] = useState<SearchTab>("parts");
  const [value, setValue] = useState("");

  const current = TABS.find((t) => t.id === activeTab)!;

  const handleSearch = () => {
    if (value.trim()) setQuery(value.trim());
    if (activeTab === "services") {
      router.push("/services");
    } else if (activeTab === "vin") {
      router.push(`/search?vin=${encodeURIComponent(value)}`);
    } else {
      router.push("/catalog");
    }
  };

  return (
    <div className="ios-section mx-4">
      <div className="ios-segment mb-5 flex">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                "ios-segment-item flex gap-1.5 sm:text-sm",
                isActive && "ios-segment-item-active"
              )}
            >
              <Icon className="h-4 w-4 stroke-[2]" />
              {tab.label}
            </button>
          );
        })}
      </div>

      <div className="relative">
        <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 stroke-[1.75] text-[#8E8E93]" />
        <Input
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleSearch()}
          placeholder={current.placeholder}
          className="bg-[#F2F2F7] pl-12"
        />
      </div>

      <Button className="mt-4 w-full" size="lg" onClick={handleSearch}>
        <Search className="h-5 w-5" />
        Найти
      </Button>

      {activeTab === "vin" && (
        <p className="ios-caption mt-3 text-center">
          Подберём запчасти по VIN за секунды
        </p>
      )}
    </div>
  );
}
