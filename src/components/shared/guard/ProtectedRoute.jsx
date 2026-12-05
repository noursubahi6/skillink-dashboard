import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../../../hooks/useAuth.js";
import { homeFor, normalizeRole } from "../../../utils/roles.js";

export default function ProtectedRoute({ allowedRoles }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="app-loading">
        <div className="loading-spinner" />
        <p>جاري تحميل حسابك...</p>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (
    allowedRoles?.length &&
    !allowedRoles.includes(normalizeRole(user.role))
  ) {
    return <Navigate to={homeFor(user.role)} replace />;
  }

  return <Outlet />;
}