import { Outlet, Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

export function AuthLayout() {
  const { token } = useAuth();
  const location = useLocation();

  if (token) {
    return <Navigate to="/dashboard" replace />;
  }

  const isLogin = location.pathname === '/login';

  if (isLogin) {
    return (
      <div className="min-h-screen w-full overflow-hidden bg-[#F8FAFC] text-foreground flex items-center justify-center relative">
        <Outlet />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#F8FAFC]">
      <div className="w-full max-w-md p-6">
        <Outlet />
      </div>
    </div>
  );
}
