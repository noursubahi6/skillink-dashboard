import { Navigate } from "react-router-dom";
import { useAuth } from "../../../hooks/useAuth.js";
import { homeFor, normalizeRole } from "../../../utils/roles.js";

export function RoleGuard({ allowedRoles = [], children }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="app-loading">
        <div className="loading-spinner" />
        <p>جاري التحقق من الصلاحيات...</p>
      </div>
    );
  }

  const normalizedRole = user ? normalizeRole(user.role) : null;

  if (!user || (allowedRoles.length > 0 && !allowedRoles.includes(normalizedRole))) {
    return <Navigate to={homeFor(user?.role)} replace />;
  }

  return children;
}

export default RoleGuard;