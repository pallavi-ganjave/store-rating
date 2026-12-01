import { Navigate, Outlet } from 'react-router-dom';
import { useAuth, homePathFor } from '../context/AuthContext';
import Navbar from './Navbar';

// Shows the page only if the user is logged in and has the right role.
// Leave "roles" empty to allow any logged-in user.
export default function ProtectedRoute({ roles }) {
  const { user } = useAuth();

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (roles && !roles.includes(user.role)) {
    return <Navigate to={homePathFor(user.role)} replace />;
  }

  return (
    <>
      <Navbar />
      <main className="page">
        <Outlet />
      </main>
    </>
  );
}
