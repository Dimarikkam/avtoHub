import type { IntegrationType } from "@/integrations/types";
import type { OneCAdapter } from "./base";
import { RestApiAdapter } from "./rest-api";
import { CommerceMlAdapter } from "./commerce-ml";
import { XmlExportAdapter } from "./xml-export";
import { CsvImportAdapter } from "./csv-import";
import { WebhookAdapter } from "./webhook";

const adapters: Record<IntegrationType, OneCAdapter> = {
  rest_api: new RestApiAdapter(),
  commerce_ml: new CommerceMlAdapter(),
  xml_export: new XmlExportAdapter(),
  csv_import: new CsvImportAdapter(),
  webhook: new WebhookAdapter(),
};

export function getAdapter(type: IntegrationType): OneCAdapter {
  const adapter = adapters[type];
  if (!adapter) throw new Error(`Unsupported integration type: ${type}`);
  return adapter;
}

export { RestApiAdapter, CommerceMlAdapter, XmlExportAdapter, CsvImportAdapter, WebhookAdapter };
