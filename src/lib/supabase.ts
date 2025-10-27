import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type UserRole = 'patient' | 'doctor' | 'admin';

export interface Profile {
  id: string;
  full_name: string;
  role: UserRole;
  phone?: string;
  date_of_birth?: string;
  avatar_url?: string;
  created_at: string;
  updated_at: string;
}

export interface DoctorProfile {
  id: string;
  specialization: string;
  license_number: string;
  qualification: string;
  experience_years: number;
  consultation_fee: number;
  bio?: string;
  is_verified: boolean;
  rating: number;
  total_consultations: number;
}

export interface Appointment {
  id: string;
  patient_id: string;
  doctor_id: string;
  appointment_date: string;
  appointment_time: string;
  duration_minutes: number;
  status: 'scheduled' | 'ongoing' | 'completed' | 'cancelled';
  reason: string;
  notes?: string;
  meeting_link?: string;
  created_at: string;
  updated_at: string;
}
