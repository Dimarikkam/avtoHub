import { ListSkeleton } from "@/shared/ui/loading-skeleton";

export default function CatalogLoading() {
  return (
    <div className="space-y-4">
      <div className="h-8 w-48 rounded-xl skeleton-shimmer" />
      <ListSkeleton count={6} />
    </div>
  );
}
