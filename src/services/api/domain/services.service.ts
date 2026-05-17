import type { AutoService } from "@/types";
import type { ServicesListInput } from "@/lib/validations/api/services";
import type { PaginatedResult } from "../core/pagination";
import { createRepositories } from "../context";
import { getServiceOrThrow } from "../repositories/services.repository";

export const servicesApiService = {
  async list(input: ServicesListInput): Promise<PaginatedResult<AutoService>> {
    const repos = await createRepositories();
    return repos.services.findMany(input);
  },

  async getById(id: string): Promise<AutoService> {
    const repos = await createRepositories();
    return getServiceOrThrow(repos.services, id);
  },
};
