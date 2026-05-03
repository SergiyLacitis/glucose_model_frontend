import { useState } from "react";
import type { FormEvent } from "react";
import { AxiosError } from "axios";
import { registerPatient } from "../api/auth";
import { Button } from "./Button";
import { Modal } from "./Modal";
import type { Gender } from "../types/api";

interface CreatePatientModalProps {
  open: boolean;
  onClose: () => void;
  onCreated: () => void;
}

const emptyForm = {
  email: "",
  password: "",
  first_name: "",
  last_name: "",
  middle_name: "",
  birth_date: "",
  gender: "male" as Gender,
};

export function CreatePatientModal({
  open,
  onClose,
  onCreated,
}: CreatePatientModalProps) {
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  function update<K extends keyof typeof form>(
    key: K,
    value: (typeof form)[K],
  ) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  function reset() {
    setForm(emptyForm);
    setError(null);
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await registerPatient({
        email: form.email,
        password: form.password,
        first_name: form.first_name,
        last_name: form.last_name,
        middle_name: form.middle_name || null,
        birth_date: form.birth_date,
        gender: form.gender,
      });
      onCreated();
      onClose();
      reset();
    } catch (err) {
      if (err instanceof AxiosError) {
        setError(err.response?.data?.detail ?? "Failed to create patient");
      } else {
        setError("Failed to create patient");
      }
    } finally {
      setSubmitting(false);
    }
  }

  function handleClose() {
    if (submitting) return;
    reset();
    onClose();
  }

  return (
    <Modal open={open} onClose={handleClose} title="Add new patient">
      <form onSubmit={handleSubmit} className="space-y-3">
        <p className="text-sm text-gray-600">
          The patient will use this email and password to sign in.
        </p>

        <input
          type="email"
          placeholder="Email"
          value={form.email}
          onChange={(e) => update("email", e.target.value)}
          className="w-full px-3 py-2 border rounded"
          required
        />
        <input
          type="password"
          placeholder="Password"
          value={form.password}
          onChange={(e) => update("password", e.target.value)}
          className="w-full px-3 py-2 border rounded"
          required
          minLength={6}
        />

        <div className="grid grid-cols-2 gap-3">
          <input
            type="text"
            placeholder="First name"
            value={form.first_name}
            onChange={(e) => update("first_name", e.target.value)}
            className="px-3 py-2 border rounded"
            required
          />
          <input
            type="text"
            placeholder="Last name"
            value={form.last_name}
            onChange={(e) => update("last_name", e.target.value)}
            className="px-3 py-2 border rounded"
            required
          />
        </div>

        <input
          type="text"
          placeholder="Middle name (optional)"
          value={form.middle_name}
          onChange={(e) => update("middle_name", e.target.value)}
          className="w-full px-3 py-2 border rounded"
        />

        <div className="grid grid-cols-2 gap-3">
          <label className="flex flex-col text-sm text-gray-600">
            Birth date
            <input
              type="date"
              value={form.birth_date}
              onChange={(e) => update("birth_date", e.target.value)}
              className="px-3 py-2 border rounded mt-1"
              required
            />
          </label>
          <label className="flex flex-col text-sm text-gray-600">
            Gender
            <select
              value={form.gender}
              onChange={(e) => update("gender", e.target.value as Gender)}
              className="px-3 py-2 border rounded mt-1"
            >
              <option value="male">Male</option>
              <option value="female">Female</option>
            </select>
          </label>
        </div>

        {error && <p className="text-sm text-red-600">{error}</p>}

        <div className="flex justify-end gap-2 pt-2">
          <Button
            type="button"
            variant="secondary"
            onClick={handleClose}
            disabled={submitting}
          >
            Cancel
          </Button>
          <Button type="submit" disabled={submitting}>
            {submitting ? "Creating..." : "Create patient"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
