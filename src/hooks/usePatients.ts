import { useEffect, useState } from "react";
import { listMyPatients } from "../api/doctors";
import type { Patient } from "../types/api";

interface UsePatientsResult {
  patients: Patient[];
  total: number;
  loading: boolean;
  error: string | null;
  reload: () => void;
}

export function usePatients(): UsePatientsResult {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  // Bumping this counter triggers a refetch
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;

    listMyPatients({ limit: 100 })
      .then((page) => {
        if (cancelled) return;
        setPatients(page.items);
        setTotal(page.total);
        setError(null);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        setError(
          err instanceof Error ? err.message : "Failed to load patients",
        );
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  function reload() {
    setLoading(true);
    setError(null);
    setReloadKey((k) => k + 1);
  }

  return { patients, total, loading, error, reload };
}
