// src/routes/index.jsx
import { Routes, Route, Navigate } from 'react-router-dom';
import LoginPage from '../pages/auth/LoginPage';
import { adminRoutes } from './admin.routes';
import { clientRoutes } from './client.routes';
import { companyRoutes } from './company.routes';

export function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      {adminRoutes}
      {clientRoutes}
      {companyRoutes}
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}