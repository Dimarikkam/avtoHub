import type { NextRequest } from "next/server";
import { appointmentsApiService } from "@/services/api/domain/appointments.service";
import { withAuth } from "@/services/api/middleware/authenticated-route";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  return withAuth(request, async (auth) =>
    appointmentsApiService.getById(id, auth.authUser.id)
  );
}
