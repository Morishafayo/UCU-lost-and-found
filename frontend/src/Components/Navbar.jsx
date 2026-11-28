import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <nav style={{ display: "flex", gap: 16, padding: 12, background: "#1f3a6e" }}>
      <Link to="/" style={{ color: "#fff" }}>Home</Link>
      {user ? (
        <>
          <Link to="/report" style={{ color: "#fff" }}>Report Item</Link>
          <Link to="/my-reports" style={{ color: "#fff" }}>My Reports</Link>
          <button onClick={handleLogout}>Logout</button>
        </>
      ) : (
        <>
          <Link to="/login" style={{ color: "#fff" }}>Login</Link>
          <Link to="/register" style={{ color: "#fff" }}>Register</Link>
        </>
      )}
    </nav>
  );
}