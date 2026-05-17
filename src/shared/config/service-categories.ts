/** Seeded in DB via migration 002 — static fallback for UI when API unavailable */
export const SERVICE_CATEGORIES = [
  { id: "sc-1", name: "Техобслуживание", slug: "maintenance", icon: "Wrench" },
  { id: "sc-2", name: "Ремонт двигателя", slug: "engine", icon: "Cog" },
  { id: "sc-3", name: "Подвеска", slug: "suspension", icon: "Car" },
  { id: "sc-4", name: "Тормоза", slug: "brakes", icon: "CircleStop" },
  { id: "sc-5", name: "Покраска", slug: "paint", icon: "Paintbrush" },
  { id: "sc-6", name: "Пескоструй", slug: "sandblast", icon: "Wind" },
  { id: "sc-7", name: "Полировка", slug: "polish", icon: "Sparkles" },
  { id: "sc-8", name: "Детейлинг", slug: "detailing", icon: "Gem" },
  { id: "sc-9", name: "Диагностика", slug: "diagnostics", icon: "Stethoscope" },
] as const;
