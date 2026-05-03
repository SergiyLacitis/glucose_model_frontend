import { useEffect, useState } from "react";
import { listPatientNotes } from "../api/notes";
import type { Note } from "../types/api";

interface UseNotesResult {
  notes: Note[];
  total: number;
  loading: boolean;
  error: string | null;
  reload: () => void;
}

export function useNotes(patientId: string): UseNotesResult {
  const [notes, setNotes] = useState<Note[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;

    listPatientNotes(patientId, { limit: 50 })
      .then((page) => {
        if (cancelled) return;
        setNotes(page.items);
        setTotal(page.total);
        setError(null);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        setError(err instanceof Error ? err.message : "Failed to load notes");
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

  return { notes, total, loading, error, reload };
}
