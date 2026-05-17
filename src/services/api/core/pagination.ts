export interface PaginationParams {
  page: number;
  limit: number;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasMore: boolean;
}

export interface PaginatedResult<T> {
  data: T[];
  pagination: PaginationMeta;
}

export function normalizePagination(
  page = 1,
  limit = 20,
  maxLimit = 100
): PaginationParams {
  const safePage = Math.max(1, Math.floor(page));
  const safeLimit = Math.min(maxLimit, Math.max(1, Math.floor(limit)));
  return { page: safePage, limit: safeLimit };
}

export function paginateArray<T>(
  items: T[],
  { page, limit }: PaginationParams
): PaginatedResult<T> {
  const total = items.length;
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const offset = (page - 1) * limit;
  const data = items.slice(offset, offset + limit);

  return {
    data,
    pagination: {
      page,
      limit,
      total,
      totalPages,
      hasMore: page < totalPages,
    },
  };
}

export function buildPaginationMeta(
  total: number,
  { page, limit }: PaginationParams
): PaginationMeta {
  const totalPages = Math.max(1, Math.ceil(total / limit));
  return {
    page,
    limit,
    total,
    totalPages,
    hasMore: page < totalPages,
  };
}

export function getRange({ page, limit }: PaginationParams): { from: number; to: number } {
  const from = (page - 1) * limit;
  const to = from + limit - 1;
  return { from, to };
}
