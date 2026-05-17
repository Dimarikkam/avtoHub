import type { Appointment } from "@/types";
import type {
  AppointmentsListInput,
  CreateAppointmentInput,
} from "@/lib/validations/api/appointments";
import type { PaginatedResult } from "../core/pagination";
import { createRepositories } from "../context";
import { getAppointmentOrThrow } from "../repositories/appointments.repository";

export const appointmentsApiService = {
  async list(
    userId: string,
    input: AppointmentsListInput
  ): Promise<PaginatedResult<Appointment>> {
    const repos = await createRepositories();
    return repos.appointments.findMany(userId, input);
  },

  async getById(id: string, userId: string): Promise<Appointment> {
    const repos = await createRepositories();
    return getAppointmentOrThrow(repos.appointments, id, userId);
  },

  async create(userId: string, input: CreateAppointmentInput): Promise<Appointment> {
    const repos = await createRepositories();
    return repos.appointments.create(userId, input);
  },
};
