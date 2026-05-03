export type Role = "patient" | "doctor" | "admin";
export type Gender = "male" | "female";

export interface User {
  id: string;
  email: string;
  role: Role;
}

export interface Token {
  access_token: string;
  refresh_token: string;
  token_type: string;
}

export interface Doctor {
  id: string;
  first_name: string;
  last_name: string;
  middle_name: string | null;
  birth_date: string;
  gender: Gender;
}

export interface Patient {
  id: string;
  first_name: string;
  last_name: string;
  middle_name: string | null;
  birth_date: string;
  gender: Gender;
  doctor_id: string;
}

export interface Page<T> {
  items: T[];
  total: number;
  limit: number;
  offset: number;
}

export interface GlucoseReading {
  id: string;
  patient_id: string;
  ts: string;
  glucose: number;
  source: string;
}

export interface PredictionPoint {
  ts: string;
  glucose: number;
  minutes_ahead: number;
}

export interface PredictionResponse {
  patient_id: string;
  horizon_min: number;
  last_observed_ts: string;
  last_observed_glucose: number;
  predictions: PredictionPoint[];
}

export interface Note {
  id: string;
  text: string;
  created_at: string;
  author_id: string;
  patient_id: string;
}

export interface DoctorRegisterPayload {
  email: string;
  password: string;
  first_name: string;
  last_name: string;
  middle_name?: string | null;
  birth_date: string;
  gender: Gender;
}

export interface PatientCreatePayload {
  email: string;
  password: string;
  first_name: string;
  last_name: string;
  middle_name?: string | null;
  birth_date: string;
  gender: Gender;
}
