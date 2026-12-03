// src/components/shared/guard/AuthGuard.jsx
import { Navigate, useLocation } from 'react-router-dom';
import { useAuthStore } from '../../../store/auth.store';

export function AuthGuard({ children }) {
  const { isAuthenticated, isInitialized } = useAuthStore();
  const location = useLocation();

  if (!isInitialized) {
    return (
      <div className="min-h-dvh flex items-center justify-center bg-bg-neutral text-text-primary">
        جاري التحقق من الجلسة...
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return children;
}