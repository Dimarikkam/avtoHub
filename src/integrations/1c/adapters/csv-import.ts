import { BaseAdapter, type AdapterCredentials } from "./base";
import type {
  FetchProductsResult,
  IntegrationRecord,
  SyncContext,
  SyncedProductRaw,
} from "@/integrations/types";

export class CsvImportAdapter extends BaseAdapter {
  readonly type = "csv_import" as const;

  async fetchProducts(
    integration: IntegrationRecord,
    credentials: AdapterCredentials,
    context: SyncContext
  ): Promise<FetchProductsResult> {
    const csvUrl =
      (credentials.config.csvUrl as string) ??
      credentials.apiUrl ??
      integration.api_url;
    if (!csvUrl) throw new Error("CSV URL is required");

    const res = await fetch(csvUrl, { signal: AbortSignal.timeout(120_000) });
    if (!res.ok) throw new Error(`CSV import failed: ${res.status}`);
    const text = await res.text();
    const delimiter = (credentials.config.delimiter as string) ?? ";";
    const products = this.parseCsv(text, delimiter, context);
    return { products, hasMore: false };
  }

  private parseCsv(
    text: string,
    delimiter: string,
    context: SyncContext
  ): SyncedProductRaw[] {
    const lines = text.split(/\r?\n/).filter((l) => l.trim());
    if (lines.length < 2) return [];

    const headers = lines[0].split(delimiter).map((h) => h.trim().toLowerCase());
    const idx = (names: string[]) =>
      headers.findIndex((h) => names.some((n) => h.includes(n)));

    const col = {
      id: idx(["external_id", "id", "ид"]),
      article: idx(["article", "артикул", "sku"]),
      brand: idx(["brand", "бренд", "manufacturer"]),
      title: idx(["title", "name", "наименование"]),
      price: idx(["price", "цена"]),
      stock: idx(["stock", "остаток", "quantity"]),
      warehouse: idx(["warehouse", "склад"]),
      oem: idx(["oem", "oem_number"]),
    };

    const products: SyncedProductRaw[] = [];

    for (let i = 1; i < lines.length; i++) {
      const cells = lines[i].split(delimiter);
      const get = (index: number) => (index >= 0 ? cells[index]?.trim() : undefined);
      const raw = {
        id: get(col.id),
        article: get(col.article),
        brand: get(col.brand),
        title: get(col.title),
        price: get(col.price),
        stock: get(col.stock),
        warehouse: get(col.warehouse),
        oem_number: get(col.oem),
      };
      const mapped = this.mapRawItem(raw);
      if (mapped) products.push(mapped);
    }

    if (context.jobType === "partial" && context.productIds?.length) {
      const ids = new Set(context.productIds);
      return products.filter((p) => ids.has(p.external_id));
    }

    return products;
  }
}
