import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

 const handleLogout = () => {
  localStorage.removeItem('token');
  navigate('/login');
}
  const linkStyle = { color: "rgb(205, 98, 98)" };

  return (
    <nav
      style={{
        display: "flex",
        gap: 16,
        padding: 12,
        background: "#1f3a6e",
      }}
    >
      <Link to="/" style={linkStyle}>Home</Link>

      {user ? (
        <>
          <Link
            to={user.role === "admin" ? "/admin" : "/dashboard"}
            style={linkStyle}
          >
            Dashboard
          </Link>
          <Link to="/report" style={linkStyle}>Report Item</Link>
          <Link to="/my-reports" style={linkStyle}>My Reports</Link>
          <button onClick={handleLogout}>Logout</button>
        </>
      ) : (
        <>
          <Link to="/login" style={linkStyle}>Login</Link>
          <Link to="/register" style={linkStyle}>Register</Link>
        </>
      )}
    </nav>
  );
}