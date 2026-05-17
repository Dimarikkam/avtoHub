export type UserRole = "customer" | "store_owner" | "service_owner" | "admin";

/** App user — maps to `public.users` in Supabase */
export interface User {
  id: string;
  email: string;
  full_name: string | null;
  phone: string | null;
  avatar_url: string | null;
  role: UserRole;
  created_at: string;
  updated_at?: string;
}

/** @deprecated Use `User` */
export type Profile = User;

export interface Car {
  id: string;
  user_id: string;
  brand: string;
  model: string;
  year: number;
  vin: string | null;
  license_plate: string | null;
  is_default: boolean;
}

export interface UserAddress {
  id: string;
  label: string;
  address: string;
  city: string;
  is_default: boolean;
}

export interface SavedPaymentMethod {
  id: string;
  type: "card" | "sbp";
  label: string;
  last4?: string;
  is_default: boolean;
}

export interface ProfileSettings {
  pushEnabled: boolean;
  emailEnabled: boolean;
  smsEnabled: boolean;
  darkMode: boolean;
}

export interface Part {
  id: string;
  store_id: string;
  name: string;
  description: string | null;
  category: string;
  brand: string;
  oem_number: string | null;
  price: number;
  stock: number;
  image_url: string | null;
  rating: number;
  reviews_count: number;
}

export interface Store {
  id: string;
  name: string;
  description: string | null;
  address: string;
  city: string;
  lat: number;
  lng: number;
  phone: string;
  rating: number;
  reviews_count: number;
  image_url: string | null;
  delivery_available: boolean;
}

export interface ServiceCategory {
  id: string;
  name: string;
  slug: string;
  icon: string;
}

export interface AutoService {
  id: string;
  category_id: string;
  name: string;
  description: string | null;
  address: string;
  city: string;
  lat: number;
  lng: number;
  phone: string;
  rating: number;
  reviews_count: number;
  image_url: string | null;
  price_from: number;
  working_hours: string;
}

export type OrderStatus =
  | "pending"
  | "confirmed"
  | "processing"
  | "shipped"
  | "delivered"
  | "cancelled";

export interface Order {
  id: string;
  user_id: string;
  store_id: string;
  status: OrderStatus;
  total: number;
  items_count: number;
  created_at: string;
  store?: Store;
}

export interface OrderItem {
  id: string;
  order_id: string;
  part_id: string;
  quantity: number;
  price: number;
  part?: Part;
}

export type ReservationStatus = "pending" | "confirmed" | "ready" | "completed" | "cancelled";

export interface Reservation {
  id: string;
  user_id: string;
  part_id: string;
  store_id: string;
  quantity: number;
  status: ReservationStatus;
  expires_at: string;
  part?: Part;
  store?: Store;
}

export type AppointmentStatus = "pending" | "confirmed" | "completed" | "cancelled";

export interface Appointment {
  id: string;
  user_id: string;
  service_id: string;
  car_id: string | null;
  scheduled_at: string;
  status: AppointmentStatus;
  notes: string | null;
  offering_id?: string;
  offering_name?: string;
  offering_price?: number;
  service?: AutoService;
  car?: Car;
}

export type NotificationType = "appointment" | "order" | "promo";

export interface AppNotification {
  id: string;
  title: string;
  body: string;
  type: NotificationType;
  read: boolean;
  created_at: string;
  href?: string;
}

export type ReviewTargetType = "store" | "service" | "part";

export interface Review {
  id: string;
  user_id: string;
  target_id: string;
  target_type: ReviewTargetType;
  rating: number;
  comment: string | null;
  created_at: string;
}

export type FavoriteTargetType = "part" | "store" | "service";

export interface Favorite {
  id: string;
  user_id: string;
  target_id: string;
  target_type: FavoriteTargetType;
}

export type CatalogSortBy =
  | "relevance"
  | "price_asc"
  | "price_desc"
  | "rating"
  | "distance";

export interface SearchFilters {
  query: string;
  category: string | null;
  brand: string | null;
  minPrice: number | null;
  maxPrice: number | null;
  maxDistance: number | null;
  city: string | null;
  sortBy: CatalogSortBy;
  inStock: boolean;
}

export interface CatalogPart extends Part {
  store: Store;
  distanceKm: number;
}

export interface CartItem {
  part: Part;
  quantity: number;
  store: Store;
}
