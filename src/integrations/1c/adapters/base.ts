import type {
  FetchProductsResult,
  IntegrationRecord,
  SyncContext,
  SyncedProductRaw,
} from "@/integrations/types";

export interface OneCAdapter {
  readonly type: IntegrationRecord["type"];
  fetchProducts(
    integration: IntegrationRecord,
    credentials: AdapterCredentials,
    context: SyncContext
  ): Promise<FetchProductsResult>;
  validateConnection?(
    integration: IntegrationRecord,
    credentials: AdapterCredentials
  ): Promise<boolean>;
}

export interface AdapterCredentials {
  apiUrl?: string;
  login?: string;
  password?: string;
  token?: string;
  config: Record<string, unknown>;
}

export abstract class BaseAdapter implements OneCAdapter {
  abstract readonly type: IntegrationRecord["type"];

  abstract fetchProducts(
    integration: IntegrationRecord,
    credentials: AdapterCredentials,
    context: SyncContext
  ): Promise<FetchProductsResult>;

  protected mapRawItem(raw: Record<string, unknown>): SyncedProductRaw | null {
    const externalId = String(raw.id ?? raw.external_id ?? raw.Ид ?? raw.Code ?? "");
    const article = String(raw.article ?? raw.Артикул ?? raw.sku ?? "");
    const brand = String(raw.brand ?? raw.Бренд ?? raw.manufacturer ?? "");
    const title = String(raw.title ?? raw.name ?? raw.Наименование ?? "");

    if (!externalId || !article || !brand || !title) return null;

    const price = Number(raw.price ?? raw.Цена ?? raw.Price ?? 0);
    const stock = Number(raw.stock ?? raw.Остаток ?? raw.quantity ?? 0);

    const imagesRaw = raw.images ?? raw.Картинки ?? raw.image;
    let images: string[] = [];
    if (Array.isArray(imagesRaw)) {
      images = imagesRaw.map(String);
    } else if (typeof imagesRaw === "string" && imagesRaw) {
      images = [imagesRaw];
    }

    return {
      external_id: externalId,
      article,
      brand,
      title,
      description: raw.description ? String(raw.description) : null,
      images,
      price: Number.isFinite(price) ? price : 0,
      stock: Number.isFinite(stock) ? Math.max(0, Math.floor(stock)) : 0,
      warehouse: raw.warehouse ? String(raw.warehouse) : null,
      category: raw.category ? String(raw.category) : null,
      oem_number: raw.oem_number ? String(raw.oem_number) : null,
      updated_at: raw.updated_at ? String(raw.updated_at) : undefined,
    };
  }
}
