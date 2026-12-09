import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../../../hooks/useAuth.js";
import { homeFor, normalizeRole } from "../../../utils/roles.js";
import BrandLoader from "../ui/BrandLoader.jsx";

export default function ProtectedRoute({ allowedRoles }) {
  const { user, loading } = useAuth();

  if (loading) {
    return <BrandLoader fullScreen text="جاري تحميل حسابك..." />;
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