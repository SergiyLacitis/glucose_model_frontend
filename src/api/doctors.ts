import api from "./client";
import type { Doctor, Page, Patient } from "../types/api";

interface PaginationParams {
  limit?: number;
  offset?: number;
}

export async function listDoctors(
  params: PaginationParams = {},
): Promise<Page<Doctor>> {
  const { data } = await api.get<Page<Doctor>>("/doctors", { params });
  return data;
}

export async function listMyPatients(
  params: PaginationParams = {},
): Promise<Page<Patient>> {
  const { data } = await api.get<Page<Patient>>("/doctors/me/patients", {
    params,
  });
  return data;
}

export async function transferPatient(
  patientId: string,
  newDoctorId: string,
): Promise<Patient> {
  const { data } = await api.post<Patient>(
    `/doctors/me/patients/${patientId}/transfer`,
    {
      new_doctor_id: newDoctorId,
    },
  );
  return data;
}
