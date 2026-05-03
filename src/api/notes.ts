import api from "./client";
import type { Note, Page } from "../types/api";

interface ListNotesParams {
  limit?: number;
  offset?: number;
}

export async function listPatientNotes(
  patientId: string,
  params: ListNotesParams = {},
): Promise<Page<Note>> {
  const { data } = await api.get<Page<Note>>(`/notes/patient/${patientId}`, {
    params,
  });
  return data;
}

export async function createNote(
  patientId: string,
  text: string,
): Promise<Note> {
  const { data } = await api.post<Note>(`/notes/${patientId}`, { text });
  return data;
}
