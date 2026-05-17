import { CatalogScreen } from "@/features/catalog/ui/catalog-screen";

type Props = {
  searchParams: Promise<{ category?: string }>;
};

export default async function CatalogPage({ searchParams }: Props) {
  const { category } = await searchParams;
  return <CatalogScreen initialCategory={category ?? null} />;
}
