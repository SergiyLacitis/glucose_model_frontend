import { useEffect, useState } from "react";
import { listDoctors } from "../api/doctors";
import type { Doctor } from "../types/api";

interface UseDoctorsResult {
  doctors: Doctor[];
  total: number;
  loading: boolean;
  error: string | null;
}

export function useDoctors(): UseDoctorsResult {
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    listDoctors({ limit: 100 })
      .then((page) => {
        if (cancelled) return;
        setDoctors(page.items);
        setTotal(page.total);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        setError(err instanceof Error ? err.message : "Failed to load doctors");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  return { doctors, total, loading, error };
}
