import { createHash } from "crypto";
import type { AvailabilityStatus, SyncedProductRaw } from "@/integrations/types";

export interface NormalizedProduct extends SyncedProductRaw {
  sync_hash: string;
  availability: AvailabilityStatus;
}

export function normalizeProduct(raw: SyncedProductRaw): NormalizedProduct {
  const article = raw.article.trim().toUpperCase();
  const brand = raw.brand.trim();
  const title = raw.title.trim();
  const stock = Math.max(0, Math.floor(raw.stock));
  const price = Math.max(0, Number(raw.price.toFixed(2)));

  const availability = resolveAvailability(stock, raw.availability);
  const images = (raw.images ?? []).filter(Boolean).slice(0, 12);

  const sync_hash = createHash("sha256")
    .update(
      JSON.stringify({
        article,
        brand,
        title,
        price,
        stock,
        warehouse: raw.warehouse,
        images,
        oem: raw.oem_number,
      })
    )
    .digest("hex");

  return {
    ...raw,
    article,
    brand,
    title,
    price,
    stock,
    images,
    availability,
    sync_hash,
  };
}

function resolveAvailability(
  stock: number,
  hint?: AvailabilityStatus
): AvailabilityStatus {
  if (hint && hint !== "unknown") return hint;
  if (stock <= 0) return "out_of_stock";
  if (stock <= 3) return "low_stock";
  return "in_stock";
}

export function buildCanonicalKey(brand: string, article: string, oem?: string | null): string {
  return `${brand.trim().toLowerCase()}|${article.trim().toLowerCase()}|${(oem ?? "").trim().toLowerCase()}`;
}
