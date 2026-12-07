import { Routes, Route, Navigate } from "react-router-dom";

import { useAuth } from "../hooks/useAuth.js";
import { homeFor, normalizeRole, ROLES } from "../utils/roles.js";

import LoginPage from "../pages/auth/LoginPage.jsx";
import ProtectedRoute from "../components/shared/guard/ProtectedRoute.jsx";
import BrandLoader from "../components/shared/ui/BrandLoader.jsx";

import { AdminRoutes } from "./admin.routes.jsx";

function RootRedirect() {
  const { user, loading } = useAuth();

  if (loading) {
    return <BrandLoader fullScreen text="جاري التحميل..." />;
  }

  const isAdmin = user && normalizeRole(user.role) === ROLES.ADMIN;
  return (
    <Navigate
      to={isAdmin ? homeFor(user.role) : "/login"}
      replace
    />
  );
}

export function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<RootRedirect />} />
      <Route path="/login" element={<LoginPage />} />

      {AdminRoutes()}

      <Route element={<ProtectedRoute allowedRoles={[ROLES.ADMIN]} />}>
        <Route path="*" element={<RootRedirect />} />
      </Route>
    </Routes>
  );
}