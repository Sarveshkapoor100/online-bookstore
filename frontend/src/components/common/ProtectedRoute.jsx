import { Navigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import Loader from './Loader';

/**
 * ProtectedRoute guards pages that require authentication.
 * - requireAuth: user must be logged in
 * - requireAdmin: user must be an admin
 * - guestOnly: only non-authenticated users (login/register pages)
 */
export default function ProtectedRoute({ children, requireAdmin = false, guestOnly = false }) {
  const { isAuthenticated, isAdmin, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader size="lg" text="Authenticating..." />
      </div>
    );
  }

  // Guest-only routes (login, register)
  if (guestOnly) {
    return isAuthenticated ? <Navigate to="/" replace /> : children;
  }

  // Must be logged in
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  // Must be admin
  if (requireAdmin && !isAdmin) {
    return <Navigate to="/" replace />;
  }

  return children;
}
