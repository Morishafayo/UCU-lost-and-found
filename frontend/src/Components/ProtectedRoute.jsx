import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();

  if (loading) {
    return <div>Loading...</div>;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return children;
}

export default ProtectedRoute;
// If adminOnly is true and user.role !== 'admin', redirect to /dashboard
if (adminOnly && user.role !== 'admin') {
  return <Navigate to="/dashboard" />;
}