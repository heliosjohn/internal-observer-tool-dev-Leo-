import { ReactElement } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import './App.css';
import 'react-toastify/dist/ReactToastify.css';
import { ToastContainer } from 'react-toastify';
import Login from './pages/auth/login';
import AdminLayout from './layouts/AdminLayout';
import UserLayout from './layouts/UserLayout';
import UserDashboard from './pages/app/dashboard';
import UserRequests from './pages/app/requests';
import UserTransactions from './pages/app/transactions';
import UserFinance from './pages/app/finance';
import UserSettings from './pages/app/settings';
import AdminDashboard from './pages/admin/dashboard';
import AdminRequestsRedirect from './pages/admin/requests';
import AdminRequestPage from './pages/admin/request';
import AdminTransactions from './pages/admin/transactions';
import AdminFinance from './pages/admin/finance';
import AdminSettings from './pages/admin/settings';
import AdminScreenshots from './pages/admin/screenshots';
import AdminGallery from './pages/admin/gallery';
import { getStoredUser } from './lib/api';

function RequireAuth({ children }: { children: ReactElement }) {
  if (!localStorage.getItem('access_token')) {
    return <Navigate to="/login" replace />;
  }
  return children;
}

function AdminOnly({ children }: { children: ReactElement }) {
  const u = getStoredUser();
  if (u?.role !== 'ADMIN') {
    return <Navigate to="/app/dashboard" replace />;
  }
  return children;
}

function UserOnly({ children }: { children: ReactElement }) {
  const u = getStoredUser();
  if (u?.role === 'ADMIN') {
    return <Navigate to="/admin/dashboard" replace />;
  }
  return children;
}

function App() {
  return (
    <div className="App min-h-screen text-slate-600 dark:text-slate-300">
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route
          path="/admin"
          element={
            <RequireAuth>
              <AdminOnly>
                <AdminLayout />
              </AdminOnly>
            </RequireAuth>
          }
        >
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard" element={<AdminDashboard />} />
          <Route path="request" element={<AdminRequestPage />} />
          <Route path="requests" element={<AdminRequestsRedirect />} />
          <Route path="transactions" element={<AdminTransactions />} />
          <Route path="finance" element={<AdminFinance />} />
          <Route path="screenshots" element={<AdminScreenshots />} />
          <Route path="gallery/:userId" element={<AdminGallery />} />
          <Route path="settings" element={<AdminSettings />} />
        </Route>
        <Route
          path="/app"
          element={
            <RequireAuth>
              <UserOnly>
                <UserLayout />
              </UserOnly>
            </RequireAuth>
          }
        >
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard" element={<UserDashboard />} />
          <Route path="requests" element={<UserRequests />} />
          <Route path="transactions" element={<UserTransactions />} />
          <Route path="finance" element={<UserFinance />} />
          <Route path="settings" element={<UserSettings />} />
        </Route>
        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
      <ToastContainer position="top-right" />
    </div>
  );
}

export default App;
