import { Navigate, Route, Routes } from 'react-router-dom';
import { useAuth, homePathFor } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';

import Login from './pages/Login';
import Signup from './pages/Signup';
import ChangePassword from './pages/ChangePassword';

import AdminDashboard from './pages/admin/AdminDashboard';
import UserList from './pages/admin/UserList';
import UserDetails from './pages/admin/UserDetails';
import AddUser from './pages/admin/AddUser';
import StoreList from './pages/admin/StoreList';
import AddStore from './pages/admin/AddStore';

import StoreBrowse from './pages/user/StoreBrowse';
import OwnerDashboard from './pages/owner/OwnerDashboard';

export default function App() {
  const { user } = useAuth();

  return (
    <Routes>
      {/* Open to everyone */}
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />

      {/* Any logged-in user */}
      <Route element={<ProtectedRoute />}>
        <Route path="/change-password" element={<ChangePassword />} />
      </Route>

      {/* Admin only */}
      <Route element={<ProtectedRoute roles={['admin']} />}>
        <Route path="/admin" element={<AdminDashboard />} />
        <Route path="/admin/users" element={<UserList />} />
        <Route path="/admin/users/new" element={<AddUser />} />
        <Route path="/admin/users/:id" element={<UserDetails />} />
        <Route path="/admin/stores" element={<StoreList />} />
        <Route path="/admin/stores/new" element={<AddStore />} />
      </Route>

      {/* Normal users only */}
      <Route element={<ProtectedRoute roles={['user']} />}>
        <Route path="/stores" element={<StoreBrowse />} />
      </Route>

      {/* Store owners only */}
      <Route element={<ProtectedRoute roles={['owner']} />}>
        <Route path="/owner" element={<OwnerDashboard />} />
      </Route>

      {/* Anything else: go to your home page, or to login */}
      <Route path="*" element={<Navigate to={user ? homePathFor(user.role) : '/login'} replace />} />
    </Routes>
  );
}
