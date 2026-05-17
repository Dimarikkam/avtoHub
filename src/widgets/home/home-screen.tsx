"use client";

import dynamic from "next/dynamic";
import { HomeHeader } from "./home-header";
import { HomeSearch } from "./home-search";
import { QuickCategories } from "./quick-categories";
import { PopularProducts } from "./popular-products";
import { PopularServices } from "./popular-services";
import type { HomePageData } from "@/lib/server/home-data";
import { useRefreshing } from "@/hooks/use-refreshing";

const PromoBanners = dynamic(
  () => import("./promo-banners").then((m) => ({ default: m.PromoBanners })),
  { loading: () => <div className="h-36 animate-pulse rounded-2xl bg-white/60 mx-4" /> }
);

const PullToRefresh = dynamic(
  () => import("@/shared/ui/pull-to-refresh").then((m) => ({ default: m.PullToRefresh })),
  { ssr: false }
);

interface HomeScreenProps {
  initialData: HomePageData;
}

export function HomeScreen({ initialData }: HomeScreenProps) {
  const { refresh } = useRefreshing();

  return (
    <div className="w-full overflow-x-hidden">
      <HomeHeader />
      <PullToRefresh onRefresh={refresh} className="min-h-[60vh]">
        <div className="space-y-6 pb-4 pt-2">
          <HomeSearch />
          <QuickCategories />
          <PromoBanners />
          <PopularServices initialServices={initialData.services} />
          <PopularProducts initialProducts={initialData.products} />
        </div>
      </PullToRefresh>
    </div>
  );
}
