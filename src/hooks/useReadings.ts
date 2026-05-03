import { useEffect, useState } from "react";
import { listReadings } from "../api/predictions";
import type { GlucoseReading } from "../types/api";

interface UseReadingsResult {
  readings: GlucoseReading[];
  total: number;
  loading: boolean;
  error: string | null;
  reload: () => void;
}

export function useReadings(patientId: string): UseReadingsResult {
  const [readings, setReadings] = useState<GlucoseReading[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;

    // Pull a generous window of recent readings; the API returns them ordered desc by ts
    listReadings(patientId, { limit: 100 })
      .then((page) => {
        if (cancelled) return;
        // Sort ascending so the chart goes left-to-right in time
        const sorted = [...page.items].sort(
          (a, b) => new Date(a.ts).getTime() - new Date(b.ts).getTime(),
        );
        setReadings(sorted);
        setTotal(page.total);
        setError(null);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        setError(
          err instanceof Error ? err.message : "Failed to load readings",
        );
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [patientId, reloadKey]);

  function reload() {
    setLoading(true);
    setError(null);
    setReloadKey((k) => k + 1);
  }

  return { readings, total, loading, error, reload };
}
