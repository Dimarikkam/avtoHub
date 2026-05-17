import { BaseAdapter, type AdapterCredentials } from "./base";
import type {
  FetchProductsResult,
  IntegrationRecord,
  SyncContext,
  SyncedProductRaw,
} from "@/integrations/types";

/** Webhook adapter reads staged payload from sync job */
export class WebhookAdapter extends BaseAdapter {
  readonly type = "webhook" as const;

  async fetchProducts(
    _integration: IntegrationRecord,
    credentials: AdapterCredentials,
    context: SyncContext
  ): Promise<FetchProductsResult> {
    const payload = credentials.config.webhookPayload as
      | { products?: Record<string, unknown>[] }
      | undefined;

    if (!payload?.products?.length) {
      return { products: [], hasMore: false };
    }

    let products = payload.products
      .map((row) => this.mapRawItem(row))
      .filter((p): p is SyncedProductRaw => p != null);

    if (context.productIds?.length) {
      const ids = new Set(context.productIds);
      products = products.filter((p) => ids.has(p.external_id));
    }

    return { products, hasMore: false };
  }
}
