import { Route } from "react-router-dom";

import ProtectedRoute from "../components/shared/guard/ProtectedRoute.jsx";
import DashboardLayout from "../components/shared/layout/DashboardLayout.jsx";

import AdminOverviewPage from "../pages/admin/AdminOverviewPage.jsx";
import AdminAnalyticsPage from "../pages/admin/AdminAnalyticsPage.jsx";
import AdminCompaniesPage from "../pages/admin/AdminCompaniesPage.jsx";
import AdminUsersPage from "../pages/admin/AdminUsersPage.jsx";
import AdminCategoriesPage from "../pages/admin/AdminCategoriesPage.jsx";
import AdminSubSkillsPage from "../pages/admin/AdminSubSkillsPage.jsx";
import AdminSettingsPage from "../pages/admin/AdminSettingsPage.jsx";
import AdminDisputesPage from "../pages/admin/AdminDisputesPage.jsx";

export function AdminRoutes() {
  return (
    <Route element={<ProtectedRoute allowedRoles={["ADMIN"]} />}>
      <Route path="/admin" element={<DashboardLayout />}>
        <Route index element={<AdminOverviewPage />} />
        <Route path="analytics" element={<AdminAnalyticsPage />} />
        <Route path="users" element={<AdminUsersPage />} />
        <Route path="companies" element={<AdminCompaniesPage />} />
        <Route path="categories" element={<AdminCategoriesPage />} />
        <Route path="sub-skills" element={<AdminSubSkillsPage />} />
        <Route path="settings" element={<AdminSettingsPage />} />
        <Route path="disputes" element={<AdminDisputesPage />} />
      </Route>
    </Route>
  );
}