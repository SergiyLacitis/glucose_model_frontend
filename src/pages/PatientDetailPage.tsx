import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { AxiosError } from "axios";
import { predictGlucose } from "../api/predictions";
import { useAuth } from "../auth/useAuth";
import { Button } from "../components/Button";
import { GlucoseChart } from "../components/GlucoseChart";
import { usePatient } from "../hooks/usePatient";
import { useReadings } from "../hooks/useReadings";
import { NotesPanel } from "../components/NotesPanel";
import type { PredictionResponse } from "../types/api";

export function PatientDetailPage() {
  const { patientId } = useParams<{ patientId: string }>();
  const { user, logout } = useAuth();
  const {
    patient,
    loading: patientLoading,
    error: patientError,
  } = usePatient(patientId ?? "");
  const {
    readings,
    loading: readingsLoading,
    error: readingsError,
    reload,
  } = useReadings(patientId ?? "");

  const [prediction, setPrediction] = useState<PredictionResponse | null>(null);
  const [predictError, setPredictError] = useState<string | null>(null);
  const [predicting, setPredicting] = useState(false);

  if (!user || !patientId) return null;

  async function handlePredict() {
    setPredictError(null);
    setPredicting(true);
    try {
      const result = await predictGlucose(patientId!);
      setPrediction(result);
    } catch (err) {
      if (err instanceof AxiosError) {
        setPredictError(err.response?.data?.detail ?? "Prediction failed");
      } else {
        setPredictError("Prediction failed");
      }
    } finally {
      setPredicting(false);
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-5xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link
              to="/doctor"
              className="text-blue-600 hover:underline text-sm"
            >
              ← Back to patients
            </Link>
            <h1 className="text-xl font-bold">Patient details</h1>
          </div>
          <Button variant="secondary" onClick={logout}>
            Log out
          </Button>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-6 py-8 space-y-6">
        {patientLoading && <p className="text-gray-500">Loading patient...</p>}
        {patientError && <p className="text-red-600">{patientError}</p>}

        {patient && (
          <section className="bg-white border border-gray-200 rounded p-6">
            <h2 className="text-lg font-semibold">
              {patient.last_name} {patient.first_name}
              {patient.middle_name ? ` ${patient.middle_name}` : ""}
            </h2>
            <p className="text-sm text-gray-500 mt-1">
              {patient.gender} · born {patient.birth_date}
            </p>
          </section>
        )}

        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold">Glucose readings</h2>
            <div className="flex gap-2">
              <Button
                variant="secondary"
                onClick={reload}
                disabled={readingsLoading}
              >
                Refresh
              </Button>
              <Button
                onClick={handlePredict}
                disabled={predicting || readings.length === 0}
              >
                {predicting ? "Predicting..." : "Run prediction"}
              </Button>
            </div>
          </div>

          {readingsLoading && (
            <p className="text-gray-500">Loading readings...</p>
          )}
          {readingsError && <p className="text-red-600">{readingsError}</p>}
          {predictError && <p className="text-red-600">{predictError}</p>}

          {!readingsLoading && !readingsError && (
            <GlucoseChart readings={readings} prediction={prediction} />
          )}

          {prediction && (
            <div className="text-sm text-gray-600">
              Forecast horizon: {prediction.horizon_min} minutes from{" "}
              {new Date(prediction.last_observed_ts).toLocaleString()}.
            </div>
          )}
        </section>
        <NotesPanel patientId={patientId} canCreate={user.role === "doctor"} />
      </main>
    </div>
  );
}
