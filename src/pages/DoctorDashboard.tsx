import { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../auth/useAuth";
import { Button } from "../components/Button";
import { PatientList } from "../components/PatientList";
import { TransferPatientModal } from "../components/TransferPatientModal";
import { usePatients } from "../hooks/usePatients";
import { CreatePatientModal } from "../components/CreatePatientModal";

import type { Patient } from "../types/api";

export function DoctorDashboard() {
  const [createOpen, setCreateOpen] = useState(false);
  const { user, logout } = useAuth();
  const { patients, total, loading, error, reload } = usePatients();
  const [transferTarget, setTransferTarget] = useState<Patient | null>(null);

  if (!user) return null;

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-5xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-6">
            <h1 className="text-xl font-bold">Doctor dashboard</h1>
            <nav className="flex gap-4 text-sm">
              <span className="text-gray-900 font-medium">My patients</span>
              <Link to="/doctors" className="text-blue-600 hover:underline">
                All doctors
              </Link>
            </nav>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-sm text-gray-500">{user.email}</span>
            <Button variant="secondary" onClick={logout}>
              Log out
            </Button>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-6 py-8 space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold">
            My patients{!loading && ` (${total})`}
          </h2>
          <div className="flex items-center gap-2">
            <Button variant="secondary" onClick={reload} disabled={loading}>
              Refresh
            </Button>
            <Button onClick={() => setCreateOpen(true)}>Add patient</Button>
          </div>
        </div>

        {loading && <p className="text-gray-500">Loading patients...</p>}
        {error && <p className="text-red-600">{error}</p>}
        {!loading && !error && (
          <PatientList
            patients={patients}
            onTransferClick={setTransferTarget}
          />
        )}
      </main>

      <TransferPatientModal
        open={transferTarget !== null}
        patient={transferTarget}
        onClose={() => setTransferTarget(null)}
        onTransferred={reload}
      />
      <CreatePatientModal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        onCreated={reload}
      />
    </div>
  );
}
