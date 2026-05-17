import type { Part } from "@/types";
import type { PartsListInput } from "@/lib/validations/api/parts";
import type { PaginatedResult } from "../core/pagination";
import { createRepositories } from "../context";
import { getPartOrThrow } from "../repositories/parts.repository";

export const partsApiService = {
  async list(input: PartsListInput): Promise<PaginatedResult<Part>> {
    const repos = await createRepositories();
    return repos.parts.findMany(input);
  },

  async getById(id: string): Promise<Part> {
    const repos = await createRepositories();
    return getPartOrThrow(repos.parts, id);
  },
};
