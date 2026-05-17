import type { SupabaseClient } from "@supabase/supabase-js";
import type { Appointment } from "@/types";
import type {
  AppointmentsListInput,
  CreateAppointmentInput,
} from "@/lib/validations/api/appointments";
import { mapAppointment, mapService } from "../mappers";
import { assertNoError } from "../core/supabase";
import {
  buildPaginationMeta,
  getRange,
  normalizePagination,
  paginateArray,
  type PaginatedResult,
} from "../core/pagination";
import { NotFoundError } from "../core/errors";

export interface AppointmentsRepository {
  findMany(userId: string, input: AppointmentsListInput): Promise<PaginatedResult<Appointment>>;
  findById(id: string, userId?: string): Promise<Appointment | null>;
  create(userId: string, input: CreateAppointmentInput): Promise<Appointment>;
}

const serverMockAppointments: Appointment[] = [];

function mapAppointmentRow(row: Record<string, unknown>): Appointment {
  const serviceRow = row.services as Record<string, unknown> | null | undefined;
  return mapAppointment(row, serviceRow ? mapService(serviceRow) : undefined);
}

class MockAppointmentsRepository implements AppointmentsRepository {
  async findMany(
    userId: string,
    input: AppointmentsListInput
  ): Promise<PaginatedResult<Appointment>> {
    const pagination = normalizePagination(input.page, input.limit);
    let items = serverMockAppointments.filter((a) => a.user_id === userId);
    if (input.status) {
      items = items.filter((a) => a.status === input.status);
    }
    items.sort(
      (a, b) => new Date(b.scheduled_at).getTime() - new Date(a.scheduled_at).getTime()
    );
    return paginateArray(items, pagination);
  }

  async findById(id: string, userId?: string): Promise<Appointment | null> {
    const apt = serverMockAppointments.find((a) => a.id === id);
    if (!apt) return null;
    if (userId && apt.user_id !== userId) return null;
    return apt;
  }

  async create(userId: string, input: CreateAppointmentInput): Promise<Appointment> {
    const created: Appointment = {
      id: `apt-${Date.now()}`,
      user_id: userId,
      service_id: input.service_id,
      car_id: input.car_id ?? null,
      scheduled_at: input.scheduled_at,
      status: "confirmed",
      notes: input.notes ?? null,
      offering_id: input.offering_id ?? undefined,
      offering_name: input.offering_name,
      offering_price: input.offering_price,
    };
    serverMockAppointments.unshift(created);
    return created;
  }
}

class SupabaseAppointmentsRepository implements AppointmentsRepository {
  constructor(private readonly db: SupabaseClient) {}

  async findMany(
    userId: string,
    input: AppointmentsListInput
  ): Promise<PaginatedResult<Appointment>> {
    const pagination = normalizePagination(input.page, input.limit);
    const { from, to } = getRange(pagination);

    let query = this.db
      .from("appointments")
      .select("*, services(*)", { count: "exact" })
      .eq("user_id", userId);

    if (input.status) query = query.eq("status", input.status);
    query = query.order("scheduled_at", { ascending: false }).range(from, to);

    const result = await query;
    const rows = assertNoError(result) ?? [];
    const total = result.count ?? rows.length;

    return {
      data: rows.map((row) => mapAppointmentRow(row as Record<string, unknown>)),
      pagination: buildPaginationMeta(total, pagination),
    };
  }

  async findById(id: string, userId?: string): Promise<Appointment | null> {
    let query = this.db
      .from("appointments")
      .select("*, services(*)")
      .eq("id", id);

    if (userId) query = query.eq("user_id", userId);

    const result = await query.maybeSingle();
    if (result.error) throw result.error;
    if (!result.data) return null;

    return mapAppointmentRow(result.data as Record<string, unknown>);
  }

  async create(userId: string, input: CreateAppointmentInput): Promise<Appointment> {
    const result = await this.db
      .from("appointments")
      .insert({
        user_id: userId,
        service_id: input.service_id,
        car_id: input.car_id,
        offering_id: input.offering_id,
        offering_name: input.offering_name,
        offering_price: input.offering_price,
        scheduled_at: input.scheduled_at,
        status: "confirmed",
        notes: input.notes,
      })
      .select("*, services(*)")
      .single();

    const row = assertNoError(result) as Record<string, unknown>;
    return mapAppointmentRow(row);
  }
}

export function createAppointmentsRepository(
  db: SupabaseClient | null
): AppointmentsRepository {
  if (db) return new SupabaseAppointmentsRepository(db);
  return new MockAppointmentsRepository();
}

export async function getAppointmentOrThrow(
  repo: AppointmentsRepository,
  id: string,
  userId?: string
): Promise<Appointment> {
  const apt = await repo.findById(id, userId);
  if (!apt) throw new NotFoundError("Appointment");
  return apt;
}
