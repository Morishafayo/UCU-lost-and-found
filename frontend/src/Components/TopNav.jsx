import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { homeFor } from '../utils';

const PUBLIC_LINKS = [
  { to: '/', label: 'Home' },
  { to: '/login', label: 'Login' },
  { to: '/register', label: 'Register' },
];

const STUDENT_LINKS = [
  { to: '/dashboard', label: 'Dashboard' },
  { to: '/report', label: 'Report item' },
  { to: '/items', label: 'Browse' },
  { to: '/my-reports', label: 'My reports' },
  { to: '/my-claims', label: 'My claims' },
];

const ADMIN_LINKS = [
  { to: '/admin', label: 'Dashboard' },
  { to: '/admin/items', label: 'All items' },
  { to: '/admin/claims', label: 'Claims' },
];

export default function TopNav() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const links = !user ? PUBLIC_LINKS : user.role === 'admin' ? ADMIN_LINKS : STUDENT_LINKS;

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  return (
    <header className="topnav">
      <Link to={user ? homeFor(user) : '/'} className="brand">
        UCU Lost &amp; Found
      </Link>

      <nav aria-label="Main">
        <ul>
          {links.map((link) => (
            <li key={link.to}>
              <NavLink to={link.to} end>{link.label}</NavLink>
            </li>
          ))}
          {user && (
            <li>
              <button type="button" className="link-button" onClick={handleLogout}>
                Log out
              </button>
            </li>
          )}
        </ul>
      </nav>
    </header>
  );
}