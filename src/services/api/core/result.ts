import { AppError, isAppError, mapSupabaseError } from "./errors";

export type ApiResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: AppError };

export function ok<T>(data: T): ApiResult<T> {
  return { ok: true, data };
}

export function err<T>(error: AppError): ApiResult<T> {
  return { ok: false, error };
}

export async function tryCatch<T>(fn: () => Promise<T>): Promise<ApiResult<T>> {
  try {
    return ok(await fn());
  } catch (error) {
    if (isAppError(error)) {
      return err(error);
    }
    if (error && typeof error === "object" && "message" in error) {
      return err(mapSupabaseError(error as { message: string; code?: string }));
    }
    return err(new AppError("INTERNAL_ERROR", "Unexpected error", 500));
  }
}
