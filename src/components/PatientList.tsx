import { Link } from "react-router-dom";
import type { Patient } from "../types/api";

interface PatientListProps {
  patients: Patient[];
  onTransferClick?: (patient: Patient) => void;
}

export function PatientList({ patients, onTransferClick }: PatientListProps) {
  if (patients.length === 0) {
    return (
      <div className="bg-white border border-dashed border-gray-300 rounded p-8 text-center text-gray-500">
        No patients yet. Add your first patient to get started.
      </div>
    );
  }

  return (
    <ul className="divide-y divide-gray-200 bg-white rounded shadow-sm border border-gray-200">
      {patients.map((p) => (
        <li
          key={p.id}
          className="p-4 flex items-center justify-between hover:bg-gray-50"
        >
          <Link to={`/patients/${p.id}`} className="flex-1 min-w-0">
            <div className="font-medium">
              {p.last_name} {p.first_name}
              {p.middle_name ? ` ${p.middle_name}` : ""}
            </div>
            <div className="text-sm text-gray-500">
              {p.gender} · born {p.birth_date}
            </div>
          </Link>
          <div className="flex items-center gap-3 ml-4">
            {onTransferClick && (
              <button
                onClick={() => onTransferClick(p)}
                className="text-sm text-blue-600 hover:underline"
              >
                Transfer
              </button>
            )}
            <span className="text-xs text-gray-400">{p.id.slice(0, 8)}</span>
          </div>
        </li>
      ))}
    </ul>
  );
}
