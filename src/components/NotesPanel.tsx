import { useState } from "react";
import type { FormEvent } from "react";
import { AxiosError } from "axios";
import { createNote } from "../api/notes";
import { useNotes } from "../hooks/useNotes";
import { Button } from "./Button";

interface NotesPanelProps {
  patientId: string;
  // Whether the current user is allowed to add notes (doctors only)
  canCreate: boolean;
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleString();
}

export function NotesPanel({ patientId, canCreate }: NotesPanelProps) {
  const { notes, total, loading, error, reload } = useNotes(patientId);
  const [text, setText] = useState("");
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const trimmed = text.trim();
    if (!trimmed) return;
    setSubmitError(null);
    setSubmitting(true);
    try {
      await createNote(patientId, trimmed);
      setText("");
      reload();
    } catch (err) {
      if (err instanceof AxiosError) {
        setSubmitError(err.response?.data?.detail ?? "Failed to save note");
      } else {
        setSubmitError("Failed to save note");
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">
          Notes{!loading && ` (${total})`}
        </h2>
        <Button variant="secondary" onClick={reload} disabled={loading}>
          Refresh
        </Button>
      </div>

      {canCreate && (
        <form
          onSubmit={handleSubmit}
          className="bg-white border border-gray-200 rounded p-4 space-y-3"
        >
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Add a note about this patient..."
            rows={3}
            className="w-full px-3 py-2 border rounded resize-y"
            required
          />
          {submitError && <p className="text-sm text-red-600">{submitError}</p>}
          <div className="flex justify-end">
            <Button type="submit" disabled={submitting || !text.trim()}>
              {submitting ? "Saving..." : "Add note"}
            </Button>
          </div>
        </form>
      )}

      {loading && <p className="text-gray-500">Loading notes...</p>}
      {error && <p className="text-red-600">{error}</p>}

      {!loading && !error && notes.length === 0 && (
        <div className="bg-white border border-dashed border-gray-300 rounded p-6 text-center text-gray-500">
          No notes yet.
        </div>
      )}

      {!loading && !error && notes.length > 0 && (
        <ul className="space-y-2">
          {notes.map((n) => (
            <li
              key={n.id}
              className="bg-white border border-gray-200 rounded p-4 space-y-1"
            >
              <p className="text-gray-900 whitespace-pre-wrap">{n.text}</p>
              <p className="text-xs text-gray-400">
                {formatDate(n.created_at)}
              </p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
