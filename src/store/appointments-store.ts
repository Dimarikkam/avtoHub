import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Appointment } from "@/types";

interface AppointmentsState {
  appointments: Appointment[];
  addAppointment: (appointment: Omit<Appointment, "id">) => Appointment;
}

export const useAppointmentsStore = create<AppointmentsState>()(
  persist(
    (set, get) => ({
      appointments: [],
      addAppointment: (appointment) => {
        const created: Appointment = {
          ...appointment,
          id: `apt-${Date.now()}`,
        };
        set({ appointments: [created, ...get().appointments] });
        return created;
      },
    }),
    { name: "autohub-appointments" }
  )
);
