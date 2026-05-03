import { Link } from "react-router-dom";
import { useAuth } from "../auth/useAuth";
import { Button } from "../components/Button";
import { useDoctors } from "../hooks/useDoctors";

export function DoctorsPage() {
  const { user, logout } = useAuth();
  const { doctors, total, loading, error } = useDoctors();

  if (!user) return null;

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-5xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-6">
            <h1 className="text-xl font-bold">Doctors</h1>
            <nav className="flex gap-4 text-sm">
              <Link to="/doctor" className="text-blue-600 hover:underline">
                My patients
              </Link>
              <span className="text-gray-900 font-medium">All doctors</span>
            </nav>
          </div>
          <Button variant="secondary" onClick={logout}>
            Log out
          </Button>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-6 py-8 space-y-6">
        <h2 className="text-lg font-semibold">
          All doctors{!loading && ` (${total})`}
        </h2>

        {loading && <p className="text-gray-500">Loading doctors...</p>}
        {error && <p className="text-red-600">{error}</p>}
        {!loading && !error && (
          <ul className="divide-y divide-gray-200 bg-white rounded shadow-sm border border-gray-200">
            {doctors.map((d) => {
              const isMe = d.id === user.id;
              return (
                <li
                  key={d.id}
                  className="p-4 flex items-center justify-between"
                >
                  <div>
                    <div className="font-medium">
                      {d.last_name} {d.first_name}
                      {d.middle_name ? ` ${d.middle_name}` : ""}
                      {isMe && (
                        <span className="ml-2 text-xs text-blue-600">
                          (you)
                        </span>
                      )}
                    </div>
                    <div className="text-sm text-gray-500">
                      {d.gender} · born {d.birth_date}
                    </div>
                  </div>
                  <span className="text-xs text-gray-400">
                    {d.id.slice(0, 8)}
                  </span>
                </li>
              );
            })}
          </ul>
        )}
      </main>
    </div>
  );
}
