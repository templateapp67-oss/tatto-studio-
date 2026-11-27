export type Service = {
  id: string;
  name: string;
  description: string | null;
  duration_minutes: number;
  price: number | null;
  is_active: boolean;
  created_at: string;
};

export type AppointmentStatus =
  | 'pending'
  | 'confirmed'
  | 'cancelled'
  | 'completed';

export type Appointment = {
  id: string;
  full_name: string;
  email: string;
  phone: string;
  service_id: string;
  appointment_date: string;
  start_time: string;
  end_time: string;
  status: AppointmentStatus;
  notes: string | null;
  created_at: string;
};

export type AppointmentWithService = Appointment & {
  service?: Pick<Service, 'id' | 'name' | 'duration_minutes' | 'price'> | null;
};

export type BusinessHours = {
  id: string;
  weekday: number;
  is_open: boolean;
  start_time: string;
  end_time: string;
};

export type BlockedDate = {
  id: string;
  blocked_date: string;
  reason: string | null;
  created_at: string;
};

export type BusinessSettings = {
  id: string;
  business_name: string | null;
  business_email: string | null;
  business_phone: string | null;
  business_address: string | null;
  slot_interval_minutes: number;
  booking_notice_hours: number;
  created_at: string;
};

export type AdminUser = {
  id: string;
  user_id: string;
  created_at: string;
};

export type Slot = {
  start: Date;
  end: Date;
  label: string;
};
