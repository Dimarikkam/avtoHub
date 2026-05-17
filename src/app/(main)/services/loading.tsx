import { ServiceListSkeleton } from "@/shared/ui/loading-skeleton";

export default function ServicesLoading() {
  return (
    <div className="space-y-4">
      <div className="h-8 w-40 rounded-xl skeleton-shimmer" />
      <ServiceListSkeleton count={5} />
    </div>
  );
}
