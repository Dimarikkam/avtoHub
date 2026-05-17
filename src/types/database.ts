/**
 * Supabase `public` schema row types (subset).
 * Regenerate with: supabase gen types typescript
 */

import type {
  AppointmentStatus,
  FavoriteTargetType,
  OrderStatus,
  ReservationStatus,
  ReviewTargetType,
  UserRole,
} from "@/types";

export interface DbUser {
  id: string;
  email: string;
  full_name: string | null;
  phone: string | null;
  avatar_url: string | null;
  role: UserRole;
  created_at: string;
  updated_at: string;
}

export interface DbCar {
  id: string;
  user_id: string;
  brand: string;
  model: string;
  year: number;
  vin: string | null;
  license_plate: string | null;
  is_default: boolean;
  created_at: string;
  updated_at: string;
}

export interface DbOrder {
  id: string;
  user_id: string;
  store_id: string;
  status: OrderStatus;
  total: number;
  items_count: number;
  created_at: string;
  updated_at: string;
}

export interface DbAppointment {
  id: string;
  user_id: string;
  service_id: string;
  car_id: string | null;
  scheduled_at: string;
  status: AppointmentStatus;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface DbFavorite {
  id: string;
  user_id: string;
  target_id: string;
  target_type: FavoriteTargetType;
  created_at: string;
}

export interface DbReview {
  id: string;
  user_id: string;
  target_id: string;
  target_type: ReviewTargetType;
  rating: number;
  comment: string | null;
  created_at: string;
  updated_at: string;
}

export interface DbReservation {
  id: string;
  user_id: string;
  part_id: string;
  store_id: string;
  quantity: number;
  status: ReservationStatus;
  expires_at: string;
  created_at: string;
  updated_at: string;
}
