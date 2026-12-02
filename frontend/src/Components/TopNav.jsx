import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext'; // use your own hook name


export default function TopNav() {
  const { user, logout } = useAuth();
  const nav = useNavigate();
  return (
    <header style={{ display:'flex', justifyContent:'space-between', padding:'10px 16px', background:'#4a1d3d' }}>
      <Link to="/" style={{ color:'#fff', fontWeight:700 }}>UCU Lost &amp; Found</Link>
      <nav style={{ display:'flex', gap:12 }}>
        {!user ? (<>
          <Link style={{color:'#fff'}} to="/login">Login</Link>
          <Link style={{color:'#fff'}} to="/register">Register</Link>
        </>) : (<>
          <Link style={{color:'#fff'}} to={user.role === 'admin' ? '/admin' : '/dashboard'}>Dashboard</Link>
          <button
  type="button"
  onClick={() => { logout(); nav('/login'); }}
  style={{ color: '#fff', background: 'transparent', border: '1px solid #fff', borderRadius: 6, padding: '4px 12px', cursor: 'pointer' }}
>
  Log out
</button>
        </>)}
      </nav>
    </header>
  );
}