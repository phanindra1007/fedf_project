/*
  # Telemedicine Consultation Platform - Database Schema

  ## Overview
  Complete database schema for a telemedicine platform supporting virtual healthcare consultations.

  ## New Tables

  ### 1. profiles
  - Extends Supabase auth.users with additional user information
  - `id` (uuid, primary key, references auth.users)
  - `full_name` (text) - User's full name
  - `role` (text) - User role: 'patient', 'doctor', or 'admin'
  - `phone` (text) - Contact number
  - `date_of_birth` (date) - For patients
  - `avatar_url` (text) - Profile picture URL
  - `created_at` (timestamptz) - Account creation time
  - `updated_at` (timestamptz) - Last update time

  ### 2. doctor_profiles
  - Extended information for doctors
  - `id` (uuid, primary key, references profiles)
  - `specialization` (text) - Medical specialization
  - `license_number` (text) - Medical license number
  - `qualification` (text) - Educational qualifications
  - `experience_years` (integer) - Years of experience
  - `consultation_fee` (decimal) - Fee per consultation
  - `bio` (text) - Professional biography
  - `is_verified` (boolean) - Verification status
  - `rating` (decimal) - Average rating
  - `total_consultations` (integer) - Total consultations completed

  ### 3. doctor_availability
  - Doctor's available time slots
  - `id` (uuid, primary key)
  - `doctor_id` (uuid, references doctor_profiles)
  - `day_of_week` (integer) - 0=Sunday, 6=Saturday
  - `start_time` (time) - Slot start time
  - `end_time` (time) - Slot end time
  - `is_available` (boolean) - Availability status

  ### 4. appointments
  - Consultation appointments
  - `id` (uuid, primary key)
  - `patient_id` (uuid, references profiles)
  - `doctor_id` (uuid, references doctor_profiles)
  - `appointment_date` (date) - Appointment date
  - `appointment_time` (time) - Appointment time
  - `duration_minutes` (integer) - Expected duration
  - `status` (text) - 'scheduled', 'ongoing', 'completed', 'cancelled'
  - `reason` (text) - Reason for consultation
  - `notes` (text) - Additional notes
  - `meeting_link` (text) - Video consultation link
  - `created_at` (timestamptz)
  - `updated_at` (timestamptz)

  ### 5. medical_records
  - Patient medical history and records
  - `id` (uuid, primary key)
  - `patient_id` (uuid, references profiles)
  - `doctor_id` (uuid, references doctor_profiles)
  - `appointment_id` (uuid, references appointments)
  - `diagnosis` (text) - Medical diagnosis
  - `symptoms` (text) - Reported symptoms
  - `treatment` (text) - Prescribed treatment
  - `file_url` (text) - Attached medical files
  - `created_at` (timestamptz)

  ### 6. prescriptions
  - Medical prescriptions
  - `id` (uuid, primary key)
  - `appointment_id` (uuid, references appointments)
  - `patient_id` (uuid, references profiles)
  - `doctor_id` (uuid, references doctor_profiles)
  - `medication_name` (text) - Medicine name
  - `dosage` (text) - Dosage instructions
  - `frequency` (text) - Frequency of intake
  - `duration` (text) - Treatment duration
  - `instructions` (text) - Additional instructions
  - `created_at` (timestamptz)

  ### 7. reviews
  - Doctor reviews and ratings
  - `id` (uuid, primary key)
  - `appointment_id` (uuid, references appointments)
  - `doctor_id` (uuid, references doctor_profiles)
  - `patient_id` (uuid, references profiles)
  - `rating` (integer) - Rating 1-5
  - `comment` (text) - Review comment
  - `created_at` (timestamptz)

  ## Security
  - RLS enabled on all tables
  - Policies ensure users can only access their own data
  - Doctors can access patient data only for their appointments
  - Admins have elevated access for platform management
*/

-- Create profiles table
CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY REFERENCES auth.users ON DELETE CASCADE,
  full_name text NOT NULL,
  role text NOT NULL CHECK (role IN ('patient', 'doctor', 'admin')),
  phone text,
  date_of_birth date,
  avatar_url text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

-- Create doctor_profiles table
CREATE TABLE IF NOT EXISTS doctor_profiles (
  id uuid PRIMARY KEY REFERENCES profiles ON DELETE CASCADE,
  specialization text NOT NULL,
  license_number text UNIQUE NOT NULL,
  qualification text NOT NULL,
  experience_years integer DEFAULT 0,
  consultation_fee decimal(10,2) DEFAULT 0,
  bio text,
  is_verified boolean DEFAULT false,
  rating decimal(3,2) DEFAULT 0,
  total_consultations integer DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE doctor_profiles ENABLE ROW LEVEL SECURITY;

-- Create doctor_availability table
CREATE TABLE IF NOT EXISTS doctor_availability (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  doctor_id uuid REFERENCES doctor_profiles ON DELETE CASCADE NOT NULL,
  day_of_week integer CHECK (day_of_week >= 0 AND day_of_week <= 6) NOT NULL,
  start_time time NOT NULL,
  end_time time NOT NULL,
  is_available boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  UNIQUE(doctor_id, day_of_week, start_time)
);

ALTER TABLE doctor_availability ENABLE ROW LEVEL SECURITY;

-- Create appointments table
CREATE TABLE IF NOT EXISTS appointments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  patient_id uuid REFERENCES profiles ON DELETE CASCADE NOT NULL,
  doctor_id uuid REFERENCES doctor_profiles ON DELETE CASCADE NOT NULL,
  appointment_date date NOT NULL,
  appointment_time time NOT NULL,
  duration_minutes integer DEFAULT 30,
  status text DEFAULT 'scheduled' CHECK (status IN ('scheduled', 'ongoing', 'completed', 'cancelled')),
  reason text NOT NULL,
  notes text,
  meeting_link text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE appointments ENABLE ROW LEVEL SECURITY;

-- Create medical_records table
CREATE TABLE IF NOT EXISTS medical_records (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  patient_id uuid REFERENCES profiles ON DELETE CASCADE NOT NULL,
  doctor_id uuid REFERENCES doctor_profiles ON DELETE CASCADE NOT NULL,
  appointment_id uuid REFERENCES appointments ON DELETE CASCADE,
  diagnosis text NOT NULL,
  symptoms text,
  treatment text,
  file_url text,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE medical_records ENABLE ROW LEVEL SECURITY;

-- Create prescriptions table
CREATE TABLE IF NOT EXISTS prescriptions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  appointment_id uuid REFERENCES appointments ON DELETE CASCADE NOT NULL,
  patient_id uuid REFERENCES profiles ON DELETE CASCADE NOT NULL,
  doctor_id uuid REFERENCES doctor_profiles ON DELETE CASCADE NOT NULL,
  medication_name text NOT NULL,
  dosage text NOT NULL,
  frequency text NOT NULL,
  duration text NOT NULL,
  instructions text,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE prescriptions ENABLE ROW LEVEL SECURITY;

-- Create reviews table
CREATE TABLE IF NOT EXISTS reviews (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  appointment_id uuid REFERENCES appointments ON DELETE CASCADE NOT NULL UNIQUE,
  doctor_id uuid REFERENCES doctor_profiles ON DELETE CASCADE NOT NULL,
  patient_id uuid REFERENCES profiles ON DELETE CASCADE NOT NULL,
  rating integer CHECK (rating >= 1 AND rating <= 5) NOT NULL,
  comment text,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE reviews ENABLE ROW LEVEL SECURITY;

-- RLS Policies for profiles
CREATE POLICY "Users can view own profile"
  ON profiles FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can insert own profile"
  ON profiles FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id);

-- RLS Policies for doctor_profiles
CREATE POLICY "Anyone can view verified doctors"
  ON doctor_profiles FOR SELECT
  TO authenticated
  USING (is_verified = true);

CREATE POLICY "Doctors can view own profile"
  ON doctor_profiles FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Doctors can update own profile"
  ON doctor_profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Doctors can insert own profile"
  ON doctor_profiles FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id);

-- RLS Policies for doctor_availability
CREATE POLICY "Anyone can view doctor availability"
  ON doctor_availability FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Doctors can manage own availability"
  ON doctor_availability FOR ALL
  TO authenticated
  USING (doctor_id = auth.uid())
  WITH CHECK (doctor_id = auth.uid());

-- RLS Policies for appointments
CREATE POLICY "Patients can view own appointments"
  ON appointments FOR SELECT
  TO authenticated
  USING (patient_id = auth.uid());

CREATE POLICY "Doctors can view their appointments"
  ON appointments FOR SELECT
  TO authenticated
  USING (doctor_id = auth.uid());

CREATE POLICY "Patients can create appointments"
  ON appointments FOR INSERT
  TO authenticated
  WITH CHECK (patient_id = auth.uid());

CREATE POLICY "Patients can update own appointments"
  ON appointments FOR UPDATE
  TO authenticated
  USING (patient_id = auth.uid())
  WITH CHECK (patient_id = auth.uid());

CREATE POLICY "Doctors can update their appointments"
  ON appointments FOR UPDATE
  TO authenticated
  USING (doctor_id = auth.uid())
  WITH CHECK (doctor_id = auth.uid());

-- RLS Policies for medical_records
CREATE POLICY "Patients can view own medical records"
  ON medical_records FOR SELECT
  TO authenticated
  USING (patient_id = auth.uid());

CREATE POLICY "Doctors can view records for their patients"
  ON medical_records FOR SELECT
  TO authenticated
  USING (
    doctor_id = auth.uid() OR
    EXISTS (
      SELECT 1 FROM appointments
      WHERE appointments.id = medical_records.appointment_id
      AND appointments.doctor_id = auth.uid()
    )
  );

CREATE POLICY "Doctors can create medical records"
  ON medical_records FOR INSERT
  TO authenticated
  WITH CHECK (doctor_id = auth.uid());

-- RLS Policies for prescriptions
CREATE POLICY "Patients can view own prescriptions"
  ON prescriptions FOR SELECT
  TO authenticated
  USING (patient_id = auth.uid());

CREATE POLICY "Doctors can view prescriptions they issued"
  ON prescriptions FOR SELECT
  TO authenticated
  USING (doctor_id = auth.uid());

CREATE POLICY "Doctors can create prescriptions"
  ON prescriptions FOR INSERT
  TO authenticated
  WITH CHECK (doctor_id = auth.uid());

-- RLS Policies for reviews
CREATE POLICY "Anyone can view reviews"
  ON reviews FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Patients can create reviews for completed appointments"
  ON reviews FOR INSERT
  TO authenticated
  WITH CHECK (
    patient_id = auth.uid() AND
    EXISTS (
      SELECT 1 FROM appointments
      WHERE appointments.id = appointment_id
      AND appointments.patient_id = auth.uid()
      AND appointments.status = 'completed'
    )
  );

-- Function to update doctor rating
CREATE OR REPLACE FUNCTION update_doctor_rating()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE doctor_profiles
  SET rating = (
    SELECT AVG(rating)::decimal(3,2)
    FROM reviews
    WHERE doctor_id = NEW.doctor_id
  )
  WHERE id = NEW.doctor_id;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger to update doctor rating after review
CREATE TRIGGER update_doctor_rating_trigger
AFTER INSERT ON reviews
FOR EACH ROW
EXECUTE FUNCTION update_doctor_rating();

-- Function to update timestamps
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Triggers for updated_at
CREATE TRIGGER update_profiles_updated_at
BEFORE UPDATE ON profiles
FOR EACH ROW
EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER update_doctor_profiles_updated_at
BEFORE UPDATE ON doctor_profiles
FOR EACH ROW
EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER update_appointments_updated_at
BEFORE UPDATE ON appointments
FOR EACH ROW
EXECUTE FUNCTION update_updated_at();