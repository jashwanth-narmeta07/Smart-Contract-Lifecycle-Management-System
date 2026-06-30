import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';

import Layout from './components/layout/Layout';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';

import AdminDashboard   from './pages/admin/AdminDashboard';
import AdminContracts   from './pages/admin/AdminContracts';
import AdminUsers       from './pages/admin/AdminUsers';
import AdminPermissions from './pages/admin/AdminPermissions';

import ManagerDashboard from './pages/manager/ManagerDashboard';
import ManagerContracts from './pages/manager/ManagerContracts';
import ManagerApprovals from './pages/manager/ManagerApprovals';

import EmployeeDashboard from './pages/employee/EmployeeDashboard';
import EmployeeContracts from './pages/employee/EmployeeContracts';
import EmployeeNotifications from './pages/employee/EmployeeNotifications';

import ContractDetail from './pages/ContractDetail';
import ContractForm   from './pages/ContractForm';
import NotFound       from './pages/NotFound';

const ProtectedRoute = ({ children, roles }) => {
  const { user, loading } = useAuth();
  if (loading) return <div className="flex items-center justify-center h-screen text-gray-400">Loading…</div>;
  if (!user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/" replace />;
  return children;
};

const RoleRedirect = () => {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (user.role === 'admin')    return <Navigate to="/admin/dashboard" replace />;
  if (user.role === 'manager')  return <Navigate to="/manager/dashboard" replace />;
  return <Navigate to="/employee/dashboard" replace />;
};

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Toaster position="top-right" toastOptions={{ duration: 3000 }} />
        <Routes>
          <Route path="/login"    element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />

          <Route path="/" element={<ProtectedRoute><Layout /></ProtectedRoute>}>
            <Route index element={<RoleRedirect />} />

            {/* Admin routes */}
            <Route path="admin/dashboard"   element={<ProtectedRoute roles={['admin']}><AdminDashboard /></ProtectedRoute>} />
            <Route path="admin/contracts"   element={<ProtectedRoute roles={['admin']}><AdminContracts /></ProtectedRoute>} />
            <Route path="admin/users"       element={<ProtectedRoute roles={['admin']}><AdminUsers /></ProtectedRoute>} />
            <Route path="admin/permissions" element={<ProtectedRoute roles={['admin']}><AdminPermissions /></ProtectedRoute>} />

            {/* Manager routes */}
            <Route path="manager/dashboard" element={<ProtectedRoute roles={['manager']}><ManagerDashboard /></ProtectedRoute>} />
            <Route path="manager/contracts" element={<ProtectedRoute roles={['manager']}><ManagerContracts /></ProtectedRoute>} />
            <Route path="manager/approvals" element={<ProtectedRoute roles={['manager']}><ManagerApprovals /></ProtectedRoute>} />

            {/* Employee routes */}
            <Route path="employee/dashboard"     element={<ProtectedRoute roles={['employee']}><EmployeeDashboard /></ProtectedRoute>} />
            <Route path="employee/contracts"     element={<ProtectedRoute roles={['employee']}><EmployeeContracts /></ProtectedRoute>} />
            <Route path="employee/notifications" element={<ProtectedRoute roles={['employee']}><EmployeeNotifications /></ProtectedRoute>} />

            {/* Shared routes — FIX: employees can now create/edit their own contracts */}
            <Route path="contracts/:id"      element={<ProtectedRoute><ContractDetail /></ProtectedRoute>} />
            <Route path="contracts/new"      element={<ProtectedRoute roles={['admin','manager','employee']}><ContractForm /></ProtectedRoute>} />
            <Route path="contracts/:id/edit" element={<ProtectedRoute roles={['admin','manager','employee']}><ContractForm /></ProtectedRoute>} />
          </Route>

          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
