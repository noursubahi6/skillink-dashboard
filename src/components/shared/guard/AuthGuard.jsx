import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../../../hooks/useAuth.js";
import BrandLoader from "../ui/BrandLoader.jsx";

export function AuthGuard({ children }) {
  const { isAuthenticated, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return <BrandLoader fullScreen text="جاري التحقق من الجلسة..." />;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return children;
}

export default AuthGuard;