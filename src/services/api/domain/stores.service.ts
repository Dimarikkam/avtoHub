import type { Store } from "@/types";
import type { StoresListInput } from "@/lib/validations/api/stores";
import type { PaginatedResult } from "../core/pagination";
import { createRepositories } from "../context";
import { getStoreOrThrow } from "../repositories/stores.repository";

export const storesApiService = {
  async list(input: StoresListInput): Promise<PaginatedResult<Store>> {
    const repos = await createRepositories();
    return repos.stores.findMany(input);
  },

  async getById(id: string): Promise<Store> {
    const repos = await createRepositories();
    return getStoreOrThrow(repos.stores, id);
  },
};
