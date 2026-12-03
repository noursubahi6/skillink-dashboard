// src/routes/admin.routes.jsx
import { Route } from 'react-router-dom';
import { AuthGuard } from '../components/shared/guard/AuthGuard';
import { RoleGuard } from '../components/shared/guard/RoleGuard';
import { ROLES } from '../utils/roles';
import AdminOverviewPage from '../pages/admin/AdminOverviewPage';

export const adminRoutes = (
  <Route
    path="/admin"
    element={
      <AuthGuard>
        <RoleGuard allowedRoles={[ROLES.SUPER_ADMIN]}>
          <AdminOverviewPage />
        </RoleGuard>
      </AuthGuard>
    }
  />
);