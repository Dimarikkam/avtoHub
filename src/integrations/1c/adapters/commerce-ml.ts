import { BaseAdapter, type AdapterCredentials } from "./base";
import type {
  FetchProductsResult,
  IntegrationRecord,
  SyncContext,
  SyncedProductRaw,
} from "@/integrations/types";

/** CommerceML 2.x — XML catalog/offers from 1C exchange */
export class CommerceMlAdapter extends BaseAdapter {
  readonly type = "commerce_ml" as const;

  async fetchProducts(
    integration: IntegrationRecord,
    credentials: AdapterCredentials,
    context: SyncContext
  ): Promise<FetchProductsResult> {
    const baseUrl = credentials.apiUrl ?? integration.api_url;
    if (!baseUrl) throw new Error("CommerceML base URL is required");

    const catalogPath = (credentials.config.catalogPath as string) ?? "/1c_exchange/import.xml";
    const offersPath = (credentials.config.offersPath as string) ?? "/1c_exchange/offers.xml";

    const authHeaders = this.buildAuth(credentials);
    const [catalogXml, offersXml] = await Promise.all([
      this.fetchXml(new URL(catalogPath, baseUrl).toString(), authHeaders),
      this.fetchXml(new URL(offersPath, baseUrl).toString(), authHeaders),
    ]);

    const products = this.parseCommerceMl(catalogXml, offersXml, context);
    return { products, hasMore: false };
  }

  private buildAuth(credentials: AdapterCredentials): Record<string, string> {
    const headers: Record<string, string> = {};
    if (credentials.login && credentials.password) {
      const encoded = Buffer.from(`${credentials.login}:${credentials.password}`).toString("base64");
      headers.Authorization = `Basic ${encoded}`;
    }
    return headers;
  }

  private async fetchXml(url: string, headers: Record<string, string>): Promise<string> {
    const res = await fetch(url, { headers, signal: AbortSignal.timeout(180_000) });
    if (!res.ok) throw new Error(`CommerceML fetch failed: ${res.status}`);
    return res.text();
  }

  private parseCommerceMl(
    catalogXml: string,
    offersXml: string,
    context: SyncContext
  ): SyncedProductRaw[] {
    const products = new Map<string, SyncedProductRaw>();

    const catalogItems = catalogXml.match(/<Товар[\s\S]*?<\/Товар>/g) ?? [];
    for (const block of catalogItems) {
      const id = this.extractTag(block, "Ид");
      const article = this.extractTag(block, "Артикул") ?? id;
      const title = this.extractTag(block, "Наименование");
      const brand = this.extractTag(block, "Производитель") ?? "Unknown";
      if (!id || !title) continue;

      products.set(id, {
        external_id: id,
        article: article ?? id,
        brand,
        title,
        description: this.extractTag(block, "Описание"),
        images: [],
        price: 0,
        stock: 0,
        category: this.extractTag(block, "Группа"),
      });
    }

    const offerBlocks = offersXml.match(/<Предложение[\s\S]*?<\/Предложение>/g) ?? [];
    for (const block of offerBlocks) {
      const id = this.extractTag(block, "Ид");
      const productRef = this.extractTag(block, "ИдТовара") ?? id;
      if (!productRef) continue;
      const existing = products.get(productRef);
      if (!existing) continue;

      const price = Number(this.extractTag(block, "ЦенаЗаЕдиницу") ?? 0);
      const stock = Number(this.extractTag(block, "Количество") ?? 0);
      existing.price = price;
      existing.stock = stock;
      existing.warehouse = this.extractTag(block, "Склад");
    }

    let list = [...products.values()];
    if (context.jobType === "partial" && context.productIds?.length) {
      const ids = new Set(context.productIds);
      list = list.filter((p) => ids.has(p.external_id));
    }

    return list;
  }

  private extractTag(xml: string, tag: string): string | null {
    const re = new RegExp(`<${tag}[^>]*>([\\s\\S]*?)<\\/${tag}>`, "i");
    const m = xml.match(re);
    return m?.[1]?.trim() ?? null;
  }
}
