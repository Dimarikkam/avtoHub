const TIME_SLOTS = [
  "09:00",
  "09:30",
  "10:00",
  "10:30",
  "11:00",
  "11:30",
  "12:00",
  "12:30",
  "13:00",
  "13:30",
  "14:00",
  "14:30",
  "15:00",
  "15:30",
  "16:00",
  "16:30",
  "17:00",
  "17:30",
  "18:00",
];

export function getBookingDates(daysAhead = 14): { value: string; label: string; weekday: string }[] {
  const result: { value: string; label: string; weekday: string }[] = [];
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  for (let i = 0; i < daysAhead; i++) {
    const d = new Date(today);
    d.setDate(today.getDate() + i);
    const value = d.toISOString().slice(0, 10);
    result.push({
      value,
      label: new Intl.DateTimeFormat("ru-RU", { day: "numeric", month: "short" }).format(d),
      weekday: new Intl.DateTimeFormat("ru-RU", { weekday: "short" }).format(d),
    });
  }

  return result;
}

export function getAvailableTimeSlots(date: string): string[] {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const selected = new Date(date + "T00:00:00");

  if (selected.getTime() > today.getTime()) {
    return TIME_SLOTS;
  }

  const now = new Date();
  const minMinutes = now.getHours() * 60 + now.getMinutes() + 60;

  return TIME_SLOTS.filter((slot) => {
    const [h, m] = slot.split(":").map(Number);
    return h * 60 + m >= minMinutes;
  });
}

export function combineDateAndTime(date: string, time: string): string {
  return new Date(`${date}T${time}:00`).toISOString();
}
