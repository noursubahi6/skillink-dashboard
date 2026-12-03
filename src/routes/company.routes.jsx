// src/routes/company.routes.jsx
import { Route } from 'react-router-dom';
import { AuthGuard } from '../components/shared/guard/AuthGuard';
import { RoleGuard } from '../components/shared/guard/RoleGuard';
import { ROLES } from '../utils/roles';
import CompanyOverviewPage from '../pages/company/CompanyOverviewPage';

export const companyRoutes = (
  <Route
    path="/company"
    element={
      <AuthGuard>
        <RoleGuard allowedRoles={[ROLES.COMPANY]}>
          <CompanyOverviewPage />
        </RoleGuard>
      </AuthGuard>
    }
  />
);