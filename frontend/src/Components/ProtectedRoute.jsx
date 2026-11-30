import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function ProtectedRoute({ children, role }) {
  const { user, loading } = useAuth();

  // Wait while AuthContext restores the saved login, so a refresh
  // doesn't kick a logged-in user back to /login
  if (loading) return null;

  if (!user) return <Navigate to="/login" replace />;

  if (role && user.role !== role) return <Navigate to="/dashboard" replace />;

  return children;
}