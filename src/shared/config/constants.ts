export const APP_NAME = "AutoHub";
export const APP_DESCRIPTION =
  "Агрегатор автозапчастей и автосервисов — поиск, бронирование и заказы в одном приложении";

export const NAV_ITEMS = [
  { href: "/", label: "Главная", icon: "Home" as const },
  { href: "/catalog", label: "Каталог", icon: "Package" as const },
  { href: "/services", label: "Сервисы", icon: "Wrench" as const },
  { href: "/orders", label: "Заказы", icon: "ShoppingBag" as const },
  { href: "/profile", label: "Профиль", icon: "User" as const },
] as const;

export const PART_CATEGORIES = [
  "Двигатель",
  "Тормоза",
  "Подвеска",
  "Электрика",
  "Кузов",
  "Фильтры",
  "Масла",
  "Шины",
] as const;

export const SERVICE_CATEGORIES = [
  "ТО и диагностика",
  "Ремонт двигателя",
  "Ходовая",
  "Кузовной ремонт",
  "Шиномонтаж",
  "Электрика",
  "Детейлинг",
] as const;
