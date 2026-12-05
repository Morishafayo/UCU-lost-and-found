import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { homeFor } from '../utils';

// <ProtectedRoute>              any logged-in user
// <ProtectedRoute role="admin"> administrators only
// <ProtectedRoute role="student"> students only
// The real security is on the backend; this only decides which page to show.
export default function ProtectedRoute({ role, children }) {
  const { user } = useAuth();

  if (!user) return <Navigate to="/login" replace />;
  if (role && user.role !== role) return <Navigate to={homeFor(user)} replace />;

  return children;
}