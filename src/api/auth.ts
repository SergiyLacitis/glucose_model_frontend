import api from "./client";
import type {
  Token,
  User,
  DoctorRegisterPayload,
  PatientCreatePayload,
} from "../types/api";

export async function login(email: string, password: string): Promise<Token> {
  const formData = new URLSearchParams();
  formData.append("username", email);
  formData.append("password", password);

  const { data } = await api.post<Token>("/auth/login", formData, {
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
  });
  return data;
}

export async function registerDoctor(
  payload: DoctorRegisterPayload,
): Promise<Token> {
  const { data } = await api.post<Token>("/auth/register", payload);
  return data;
}

export async function getMe(): Promise<User> {
  const { data } = await api.get<User>("/auth/users/me");
  return data;
}

export async function registerPatient(
  payload: PatientCreatePayload,
): Promise<{ status: string; patient_id: string }> {
  const { data } = await api.post("/auth/register-patient", payload);
  return data;
}
