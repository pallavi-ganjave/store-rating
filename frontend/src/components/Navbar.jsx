import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { formatRole } from '../utils/format';
import Avatar from './Avatar';
import Icon from './Icon';

// Links each role can see in the top bar
const LINKS = {
  admin: [
    { to: '/admin', label: 'Dashboard', end: true },
    { to: '/admin/users', label: 'Users' },
    { to: '/admin/stores', label: 'Stores' },
  ],
  user: [{ to: '/stores', label: 'Stores' }],
  owner: [{ to: '/owner', label: 'My Store' }],
};

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/login');
  }

  return (
    <header className="navbar">
      <span className="brand">
        <span className="brand-logo"><Icon name="star" size={16} /></span>
        Store Ratings
      </span>

      <nav>
        {LINKS[user.role].map((link) => (
          <NavLink key={link.to} to={link.to} end={link.end}>
            {link.label}
          </NavLink>
        ))}
        <NavLink to="/change-password">Change Password</NavLink>
      </nav>

      <div className="navbar-user">
        <Avatar name={user.name} size={34} />
        <div className="navbar-user-text">
          <strong>{user.name}</strong>
          <small>{formatRole(user.role)}</small>
        </div>
        <button className="btn btn-outline btn-icon" onClick={handleLogout} title="Log out">
          <Icon name="logout" size={16} />
          <span>Log out</span>
        </button>
      </div>
    </header>
  );
}
