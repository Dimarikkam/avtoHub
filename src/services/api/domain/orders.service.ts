import type { Order } from "@/types";
import type { CreateOrderInput, OrdersListInput } from "@/lib/validations/api/orders";
import type { PaginatedResult } from "../core/pagination";
import { createRepositories } from "../context";
import { getOrderOrThrow } from "../repositories/orders.repository";

export const ordersApiService = {
  async list(userId: string, input: OrdersListInput): Promise<PaginatedResult<Order>> {
    const repos = await createRepositories();
    return repos.orders.findMany(input, userId);
  },

  async getById(id: string, userId: string): Promise<Order> {
    const repos = await createRepositories();
    return getOrderOrThrow(repos.orders, id, userId);
  },

  async create(userId: string, input: CreateOrderInput): Promise<Order> {
    const repos = await createRepositories();
    return repos.orders.create(input, userId);
  },
};
