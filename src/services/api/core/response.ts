import { NextResponse } from "next/server";
import { isAppError } from "./errors";
import type { PaginatedResult } from "./pagination";

export function jsonSuccess<T>(data: T, status = 200) {
  return NextResponse.json({ success: true, data }, { status });
}

export function jsonPaginated<T>(result: PaginatedResult<T>, status = 200) {
  return NextResponse.json(
    {
      success: true,
      data: result.data,
      pagination: result.pagination,
    },
    { status }
  );
}

export function jsonError(error: unknown) {
  if (isAppError(error)) {
    return NextResponse.json(
      {
        success: false,
        error: {
          code: error.code,
          message: error.message,
          details: error.details,
        },
      },
      { status: error.statusCode }
    );
  }

  console.error("[API]", error);
  return NextResponse.json(
    {
      success: false,
      error: {
        code: "INTERNAL_ERROR",
        message: "Internal server error",
      },
    },
    { status: 500 }
  );
}

export async function handleApiRoute<T>(handler: () => Promise<T>) {
  try {
    const data = await handler();
    return jsonSuccess(data);
  } catch (error) {
    return jsonError(error);
  }
}

export async function handleApiRoutePaginated<T>(handler: () => Promise<PaginatedResult<T>>) {
  try {
    const result = await handler();
    return jsonPaginated(result);
  } catch (error) {
    return jsonError(error);
  }
}

export const handleApiError = jsonError;
