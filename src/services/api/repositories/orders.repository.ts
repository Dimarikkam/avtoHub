import type { SupabaseClient } from "@supabase/supabase-js";
import type { Order } from "@/types";
import { mapOrder } from "../mappers";
import { assertNoError } from "../core/supabase";
import {
  buildPaginationMeta,
  getRange,
  normalizePagination,
  type PaginatedResult,
} from "../core/pagination";
import { NotFoundError, DatabaseError } from "../core/errors";
import type { CreateOrderInput, OrdersListInput } from "@/lib/validations/api/orders";

export interface OrdersRepository {
  findMany(input: OrdersListInput, userId: string): Promise<PaginatedResult<Order>>;
  findById(id: string, userId: string): Promise<Order | null>;
  create(input: CreateOrderInput, userId: string): Promise<Order>;
}

class SupabaseOrdersRepository implements OrdersRepository {
  constructor(private readonly db: SupabaseClient) {}

  async findMany(input: OrdersListInput, userId: string): Promise<PaginatedResult<Order>> {
    const pagination = normalizePagination(input.page, input.limit);
    const { from, to } = getRange(pagination);

    const result = await this.db
      .from("orders")
      .select("*, stores(*)")
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .range(from, to);

    const rows = assertNoError(result) ?? [];
    return {
      data: rows.map((r) => mapOrder(r as Record<string, unknown>)),
      pagination: buildPaginationMeta(result.count ?? rows.length, pagination),
    };
  }

  async findById(id: string, userId: string): Promise<Order | null> {
    const result = await this.db
      .from("orders")
      .select("*, stores(*)")
      .eq("id", id)
      .eq("user_id", userId)
      .maybeSingle();
    if (result.error) throw result.error;
    return result.data ? mapOrder(result.data as Record<string, unknown>) : null;
  }

  async create(input: CreateOrderInput, userId: string): Promise<Order> {
    const subtotal = input.items.reduce((sum, i) => sum + i.price * i.quantity, 0);
    const total = subtotal - input.discount_amount + input.delivery_fee;

    const { data, error } = await this.db
      .from("orders")
      .insert({
        user_id: userId,
        store_id: input.store_id,
        status: "pending",
        total,
        items_count: input.items.length,
        delivery_method: input.delivery_method,
        payment_method: input.payment_method,
      })
      .select("*, stores(*)")
      .single();
    if (error) throw error;
    return mapOrder(data as Record<string, unknown>);
  }
}

export function createOrdersRepository(db: SupabaseClient | null): OrdersRepository {
  if (!db) throw new DatabaseError("Database not configured");
  return new SupabaseOrdersRepository(db);
}

export async function getOrderOrThrow(
  repo: OrdersRepository,
  id: string,
  userId: string
): Promise<Order> {
  const order = await repo.findById(id, userId);
  if (!order) throw new NotFoundError("Order");
  return order;
}
