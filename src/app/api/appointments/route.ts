import type { NextRequest } from "next/server";
import {
  appointmentsListSchema,
  createAppointmentSchema,
} from "@/lib/validations/api/appointments";
import { parseBody, parseQuery } from "@/services/api/core/validate";
import { appointmentsApiService } from "@/services/api/domain/appointments.service";
import { withAuth, withAuthPaginated } from "@/services/api/middleware/authenticated-route";

export async function GET(request: NextRequest) {
  return withAuthPaginated(request, async (auth) => {
    const input = parseQuery(appointmentsListSchema, request.nextUrl.searchParams);
    return appointmentsApiService.list(auth.authUser.id, input);
  });
}

export async function POST(request: NextRequest) {
  return withAuth(request, async (auth) => {
    const body = await request.json();
    const input = parseBody(createAppointmentSchema, body);
    return appointmentsApiService.create(auth.authUser.id, input);
  });
}
