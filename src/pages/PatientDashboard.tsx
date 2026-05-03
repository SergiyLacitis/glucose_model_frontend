import { useAuth } from "../auth/useAuth";

export function PatientDashboard() {
  const { user, logout } = useAuth();
  if (!user) return null;

  return (
    <div className="p-8">
      <div className="flex justify-between mb-6">
        <h1 className="text-2xl font-bold">My data</h1>
        <button
          onClick={logout}
          className="text-sm text-gray-600 hover:text-gray-900"
        >
          Log out
        </button>
      </div>
      <p>Welcome, {user.email}</p>
      {/* TODO: readings, prediction, notes */}
    </div>
  );
}
