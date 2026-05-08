import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { OverdueProvider } from './contexts/OverdueContext';
import { AuthLayout } from './layouts/AuthLayout';
import { AdminLayout } from './layouts/AdminLayout';
import { Login } from './pages/Login';
import { Dashboard } from './pages/Dashboard';
import { Toaster } from './components/ui/toaster';

import { Members } from './pages/Members';
import { Trainers } from './pages/Trainers';
import { Fees } from './pages/Fees';
import { Supplements } from './pages/Supplements';
import { Attendance } from './pages/Attendance';

function AppRoutes() {
  return (
    <Routes>
      <Route element={<AuthLayout />}>
        <Route path="/login" element={<Login />} />
      </Route>
      
      <Route element={<AdminLayout />}>
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/members" element={<Members />} />
        <Route path="/trainers" element={<Trainers />} />
        <Route path="/fees" element={<Fees />} />
        <Route path="/supplements" element={<Supplements />} />
        <Route path="/attendance" element={<Attendance />} />
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Route>
    </Routes>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <OverdueProvider>
        <Router>
          <AppRoutes />
          <Toaster />
        </Router>
      </OverdueProvider>
    </AuthProvider>
  );
}
