import { BaseAdapter, type AdapterCredentials } from "./base";
import type {
  FetchProductsResult,
  IntegrationRecord,
  SyncContext,
} from "@/integrations/types";

export class XmlExportAdapter extends BaseAdapter {
  readonly type = "xml_export" as const;

  async fetchProducts(
    integration: IntegrationRecord,
    credentials: AdapterCredentials,
    context: SyncContext
  ): Promise<FetchProductsResult> {
    const feedUrl =
      (credentials.config.feedUrl as string) ??
      credentials.apiUrl ??
      integration.api_url;
    if (!feedUrl) throw new Error("XML feed URL is required");

    const res = await fetch(feedUrl, { signal: AbortSignal.timeout(180_000) });
    if (!res.ok) throw new Error(`XML export failed: ${res.status}`);
    const xml = await res.text();

    const itemBlocks = xml.match(/<(?:item|product|Товар)[\s\S]*?<\/(?:item|product|Товар)>/gi) ?? [];
    const products = itemBlocks
      .map((block) => {
        const get = (tag: string) => {
          const m = block.match(new RegExp(`<${tag}[^>]*>([\\s\\S]*?)<\\/${tag}>`, "i"));
          return m?.[1]?.trim();
        };
        return this.mapRawItem({
          id: get("id") ?? get("Ид"),
          article: get("article") ?? get("Артикул"),
          brand: get("brand") ?? get("Бренд"),
          title: get("title") ?? get("name") ?? get("Наименование"),
          price: get("price") ?? get("Цена"),
          stock: get("stock") ?? get("quantity"),
          description: get("description"),
          image: get("image") ?? get("picture"),
        });
      })
      .filter((p): p is NonNullable<typeof p> => p != null);

    let filtered = products;
    if (context.jobType === "partial" && context.productIds?.length) {
      const ids = new Set(context.productIds);
      filtered = products.filter((p) => ids.has(p.external_id));
    }

    return { products: filtered, hasMore: false };
  }
}
