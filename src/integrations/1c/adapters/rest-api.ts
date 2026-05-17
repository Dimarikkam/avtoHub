import { BaseAdapter, type AdapterCredentials } from "./base";
import type {
  FetchProductsResult,
  IntegrationRecord,
  SyncContext,
} from "@/integrations/types";

export class RestApiAdapter extends BaseAdapter {
  readonly type = "rest_api" as const;

  async fetchProducts(
    integration: IntegrationRecord,
    credentials: AdapterCredentials,
    context: SyncContext
  ): Promise<FetchProductsResult> {
    const baseUrl = credentials.apiUrl ?? integration.api_url;
    if (!baseUrl) throw new Error("REST API URL is required");

    const config = credentials.config;
    const endpoint =
      (config.productsEndpoint as string) ?? "/hs/autohub/products";
    const page = Number(config.page ?? 1);
    const limit = Number(config.limit ?? 500);

    const url = new URL(endpoint, baseUrl);
    url.searchParams.set("page", String(page));
    url.searchParams.set("limit", String(limit));
    if (context.jobType === "incremental" && context.since) {
      url.searchParams.set("modifiedSince", context.since);
    }
    if (context.productIds?.length) {
      url.searchParams.set("ids", context.productIds.join(","));
    }

    const headers: Record<string, string> = {
      Accept: "application/json",
    };
    if (credentials.token) {
      headers.Authorization = `Bearer ${credentials.token}`;
    } else if (credentials.login && credentials.password) {
      const encoded = Buffer.from(`${credentials.login}:${credentials.password}`).toString("base64");
      headers.Authorization = `Basic ${encoded}`;
    }

    const response = await fetch(url.toString(), { headers, signal: AbortSignal.timeout(120_000) });
    if (!response.ok) {
      throw new Error(`1C REST API error: ${response.status} ${response.statusText}`);
    }

    const body = (await response.json()) as {
      items?: Record<string, unknown>[];
      products?: Record<string, unknown>[];
      data?: Record<string, unknown>[];
      hasMore?: boolean;
      nextCursor?: string;
    };

    const rows = body.items ?? body.products ?? body.data ?? [];
    const products = rows
      .map((row) => this.mapRawItem(row))
      .filter((p): p is NonNullable<typeof p> => p != null);

    return {
      products,
      hasMore: Boolean(body.hasMore),
      cursor: body.nextCursor,
    };
  }

  async validateConnection(
    integration: IntegrationRecord,
    credentials: AdapterCredentials
  ): Promise<boolean> {
    const baseUrl = credentials.apiUrl ?? integration.api_url;
    if (!baseUrl) return false;
    const healthUrl = new URL(
      (credentials.config.healthEndpoint as string) ?? "/hs/autohub/health",
      baseUrl
    );
    const res = await fetch(healthUrl.toString(), { signal: AbortSignal.timeout(10_000) });
    return res.ok;
  }
}
