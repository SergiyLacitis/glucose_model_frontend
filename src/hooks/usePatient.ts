import { useEffect, useState } from "react";
import { listMyPatients } from "../api/doctors";
import type { Patient } from "../types/api";

interface UsePatientResult {
  patient: Patient | null;
  loading: boolean;
  error: string | null;
}

export function usePatient(patientId: string): UsePatientResult {
  const [patient, setPatient] = useState<Patient | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    // Backend has no GET /patients/{id}, so we look up among the doctor's patients
    listMyPatients({ limit: 100 })
      .then((page) => {
        if (cancelled) return;
        const found = page.items.find((p) => p.id === patientId) ?? null;
        setPatient(found);
        if (!found) setError("Patient not found among your patients");
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        setError(err instanceof Error ? err.message : "Failed to load patient");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [patientId]);

  return { patient, loading, error };
}
