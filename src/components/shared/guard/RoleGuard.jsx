import { Navigate } from "react-router-dom";
import { useAuth } from "../../../hooks/useAuth.js";
import { homeFor, normalizeRole } from "../../../utils/roles.js";
import BrandLoader from "../ui/BrandLoader.jsx";

export function RoleGuard({ allowedRoles = [], children }) {
  const { user, loading } = useAuth();

  if (loading) {
    return <BrandLoader fullScreen text="جاري التحقق من الصلاحيات..." />;
  }

  const normalizedRole = user ? normalizeRole(user.role) : null;

  if (!user || (allowedRoles.length > 0 && !allowedRoles.includes(normalizedRole))) {
    return <Navigate to={homeFor(user?.role)} replace />;
  }

  return children;
}

export default RoleGuard;