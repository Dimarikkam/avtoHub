import type {
  Appointment,
  AutoService,
  Order,
  OrderItem,
  Part,
  Store,
} from "@/types";

function num(value: unknown): number {
  if (typeof value === "number") return value;
  if (typeof value === "string") return parseFloat(value);
  return 0;
}

export function mapPart(row: Record<string, unknown>): Part {
  return {
    id: row.id as string,
    store_id: row.store_id as string,
    name: row.name as string,
    description: (row.description as string) ?? null,
    category: row.category as string,
    brand: row.brand as string,
    oem_number: (row.oem_number as string) ?? null,
    price: num(row.price),
    stock: Number(row.stock ?? 0),
    image_url: (row.image_url as string) ?? null,
    rating: num(row.rating),
    reviews_count: Number(row.reviews_count ?? 0),
  };
}

export function mapStore(row: Record<string, unknown>): Store {
  return {
    id: row.id as string,
    name: row.name as string,
    description: (row.description as string) ?? null,
    address: row.address as string,
    city: row.city as string,
    lat: Number(row.lat),
    lng: Number(row.lng),
    phone: row.phone as string,
    rating: num(row.rating),
    reviews_count: Number(row.reviews_count ?? 0),
    image_url: (row.image_url as string) ?? null,
    delivery_available: Boolean(row.delivery_available ?? true),
  };
}

export function mapService(row: Record<string, unknown>): AutoService {
  return {
    id: row.id as string,
    category_id: row.category_id as string,
    name: row.name as string,
    description: (row.description as string) ?? null,
    address: row.address as string,
    city: row.city as string,
    lat: Number(row.lat),
    lng: Number(row.lng),
    phone: row.phone as string,
    rating: num(row.rating),
    reviews_count: Number(row.reviews_count ?? 0),
    image_url: (row.image_url as string) ?? null,
    price_from: num(row.price_from),
    working_hours: (row.working_hours as string) ?? "09:00–20:00",
  };
}

export function mapOrder(row: Record<string, unknown>, store?: Store): Order {
  return {
    id: row.id as string,
    user_id: row.user_id as string,
    store_id: row.store_id as string,
    status: row.status as Order["status"],
    total: num(row.total),
    items_count: Number(row.items_count ?? 0),
    created_at: row.created_at as string,
    store,
  };
}

export function mapOrderItem(row: Record<string, unknown>, part?: Part): OrderItem {
  return {
    id: row.id as string,
    order_id: row.order_id as string,
    part_id: row.part_id as string,
    quantity: Number(row.quantity),
    price: num(row.price),
    part,
  };
}

export function mapAppointment(
  row: Record<string, unknown>,
  service?: AutoService
): Appointment {
  return {
    id: row.id as string,
    user_id: row.user_id as string,
    service_id: row.service_id as string,
    car_id: (row.car_id as string) ?? null,
    scheduled_at: row.scheduled_at as string,
    status: row.status as Appointment["status"],
    notes: (row.notes as string) ?? null,
    offering_id: (row.offering_id as string) ?? undefined,
    offering_name: (row.offering_name as string) ?? undefined,
    offering_price:
      row.offering_price != null ? num(row.offering_price) : undefined,
    service,
  };
}
