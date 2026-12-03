// src/routes/client.routes.jsx
import { Route } from 'react-router-dom';
import { AuthGuard } from '../components/shared/guard/AuthGuard';
import { RoleGuard } from '../components/shared/guard/RoleGuard';
import { ROLES } from '../utils/roles';
import ClientOverviewPage from '../pages/client/ClientOverviewPage';

export const clientRoutes = (
  <Route
    path="/client"
    element={
      <AuthGuard>
        <RoleGuard allowedRoles={[ROLES.USER]}>
          <ClientOverviewPage />
        </RoleGuard>
      </AuthGuard>
    }
  />
);