// src/components/shared/guard/RoleGuard.jsx
import { Navigate } from 'react-router-dom';
import { useAuthStore } from '../../../store/auth.store';
import { getHomePathByRole } from '../../../utils/roles';

export function RoleGuard({ allowedRoles = [], children }) {
  const { role } = useAuthStore();

  if (!role || !allowedRoles.includes(role)) {
    return <Navigate to={getHomePathByRole(role)} replace />;
  }

  return children;
}