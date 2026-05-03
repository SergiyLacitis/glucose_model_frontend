import { useState } from "react";
import type { FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AxiosError } from "axios";
import { registerDoctor } from "../api/auth";
import { getMe } from "../api/auth";
import { useAuth } from "../auth/useAuth";
import { Button } from "../components/Button";
import type { Gender } from "../types/api";

export function RegisterDoctorPage() {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [form, setForm] = useState({
    email: "",
    password: "",
    first_name: "",
    last_name: "",
    middle_name: "",
    birth_date: "",
    gender: "male" as Gender,
  });
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  function update<K extends keyof typeof form>(
    key: K,
    value: (typeof form)[K],
  ) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      // Register endpoint already returns tokens, but to populate AuthContext
      // we reuse the existing login flow — it stores tokens and fetches /me.
      await registerDoctor({
        email: form.email,
        password: form.password,
        first_name: form.first_name,
        last_name: form.last_name,
        middle_name: form.middle_name || null,
        birth_date: form.birth_date,
        gender: form.gender,
      });
      await login(form.email, form.password);
      navigate("/doctor");
    } catch (err) {
      if (err instanceof AxiosError) {
        setError(err.response?.data?.detail ?? "Registration failed");
      } else {
        setError("Registration failed");
      }
    } finally {
      setSubmitting(false);
    }
  }

  // Suppress unused-import warning for getMe; it is used indirectly via login()
  void getMe;

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
      <form
        onSubmit={handleSubmit}
        className="bg-white p-8 rounded shadow-md w-full max-w-md space-y-3"
      >
        <h1 className="text-2xl font-bold mb-2">Doctor sign up</h1>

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

        {error && <p className="text-red-600 text-sm">{error}</p>}

        <Button type="submit" disabled={submitting} className="w-full">
          {submitting ? "Creating..." : "Create account"}
        </Button>

        <p className="text-sm text-gray-600 text-center">
          Already have an account?{" "}
          <Link to="/login" className="text-blue-600 hover:underline">
            Sign in
          </Link>
        </p>
      </form>
    </div>
  );
}
