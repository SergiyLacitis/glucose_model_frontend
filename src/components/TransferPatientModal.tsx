import { useMemo, useState } from "react";
import type { FormEvent } from "react";
import { AxiosError } from "axios";
import { transferPatient } from "../api/doctors";
import { useAuth } from "../auth/useAuth";
import { useDoctors } from "../hooks/useDoctors";
import { Button } from "./Button";
import { Modal } from "./Modal";
import type { Patient } from "../types/api";

interface TransferPatientModalProps {
  open: boolean;
  patient: Patient | null;
  onClose: () => void;
  onTransferred: () => void;
}

export function TransferPatientModal({
  open,
  patient,
  onClose,
  onTransferred,
}: TransferPatientModalProps) {
  const { user } = useAuth();
  const {
    doctors,
    loading: doctorsLoading,
    error: doctorsError,
  } = useDoctors();
  const [selectedDoctorId, setSelectedDoctorId] = useState<string>("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Exclude the current doctor from the dropdown
  const availableDoctors = useMemo(
    () => doctors.filter((d) => d.id !== user?.id),
    [doctors, user?.id],
  );

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!patient || !selectedDoctorId) return;
    setError(null);
    setSubmitting(true);
    try {
      await transferPatient(patient.id, selectedDoctorId);
      onTransferred();
      onClose();
      setSelectedDoctorId("");
    } catch (err) {
      if (err instanceof AxiosError) {
        setError(err.response?.data?.detail ?? "Transfer failed");
      } else {
        setError("Transfer failed");
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Modal open={open} onClose={onClose} title="Transfer patient">
      {patient && (
        <form onSubmit={handleSubmit} className="space-y-4">
          <p className="text-sm text-gray-600">
            You are about to transfer{" "}
            <span className="font-medium text-gray-900">
              {patient.last_name} {patient.first_name}
            </span>{" "}
            to another doctor. This action takes effect immediately.
          </p>

          {doctorsLoading && (
            <p className="text-sm text-gray-500">Loading doctors...</p>
          )}
          {doctorsError && (
            <p className="text-sm text-red-600">{doctorsError}</p>
          )}

          {!doctorsLoading && !doctorsError && (
            <label className="block text-sm">
              <span className="text-gray-700">New doctor</span>
              <select
                value={selectedDoctorId}
                onChange={(e) => setSelectedDoctorId(e.target.value)}
                className="mt-1 w-full px-3 py-2 border rounded"
                required
              >
                <option value="" disabled>
                  Select a doctor...
                </option>
                {availableDoctors.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.last_name} {d.first_name}
                    {d.middle_name ? ` ${d.middle_name}` : ""}
                  </option>
                ))}
              </select>
            </label>
          )}

          {error && <p className="text-sm text-red-600">{error}</p>}

          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="secondary" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={submitting || !selectedDoctorId}>
              {submitting ? "Transferring..." : "Transfer"}
            </Button>
          </div>
        </form>
      )}
    </Modal>
  );
}
