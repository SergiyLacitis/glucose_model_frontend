import api from "./client";
import type { GlucoseReading, Page, PredictionResponse } from "../types/api";

interface ListReadingsParams {
  limit?: number;
  offset?: number;
}

export async function listReadings(
  patientId: string,
  params: ListReadingsParams = {},
): Promise<Page<GlucoseReading>> {
  const { data } = await api.get<Page<GlucoseReading>>(
    `/predictions/patients/${patientId}/readings`,
    { params },
  );
  return data;
}

export async function predictGlucose(
  patientId: string,
): Promise<PredictionResponse> {
  const { data } = await api.post<PredictionResponse>(
    `/predictions/patients/${patientId}/predict`,
  );
  return data;
}
