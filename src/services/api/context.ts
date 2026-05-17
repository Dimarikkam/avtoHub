import type { SupabaseClient } from "@supabase/supabase-js";
import { getServerSupabase } from "./core/supabase";
import { createPartsRepository, type PartsRepository } from "./repositories/parts.repository";
import { createStoresRepository, type StoresRepository } from "./repositories/stores.repository";
import { createServicesRepository, type ServicesRepository } from "./repositories/services.repository";
import {
  createAppointmentsRepository,
  type AppointmentsRepository,
} from "./repositories/appointments.repository";
import { createOrdersRepository, type OrdersRepository } from "./repositories/orders.repository";

export interface Repositories {
  parts: PartsRepository;
  stores: StoresRepository;
  services: ServicesRepository;
  appointments: AppointmentsRepository;
  orders: OrdersRepository;
}

export async function createRepositories(db?: SupabaseClient | null): Promise<Repositories> {
  const client = db === undefined ? await getServerSupabase() : db;
  return {
    parts: createPartsRepository(client),
    stores: createStoresRepository(client),
    services: createServicesRepository(client),
    appointments: createAppointmentsRepository(client),
    orders: createOrdersRepository(client),
  };
}
