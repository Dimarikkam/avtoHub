import { catalogApiService } from "@/services/api/catalog.service";
import { jsonSuccess, handleApiError } from "@/services/api/core/response";
import { NotFoundError } from "@/services/api/core/errors";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const { searchParams } = new URL(request.url);
    const lat = searchParams.get("lat");
    const lng = searchParams.get("lng");
    const product = await catalogApiService.getById(
      id,
      lat ? Number(lat) : undefined,
      lng ? Number(lng) : undefined
    );
    if (!product) throw new NotFoundError("Product");
    return jsonSuccess(product);
  } catch (error) {
    return handleApiError(error);
  }
}
