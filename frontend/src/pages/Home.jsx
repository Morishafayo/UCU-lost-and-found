import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import logo from '../assets/UCU.jpeg';

export default function Home() {
  const { user } = useAuth();

  return (
    <div style={{ maxWidth: 700, margin: "40px auto", padding: 16, textAlign: "center" }}>
  <img src={logo} alt="Uganda Christian University logo" className="logo" />
      <h2>UCU Campus Lost and Found</h2>
      <p>Lost something on campus? Found something that isn't yours? Report it here and help it get back to its owner.</p>
      {user ? (
        <Link to="/report">Report an item</Link>
      ) : (
        <>
          <Link to="/login">Login</Link> or <Link to="/register">Register</Link> to get started.
        </>
      )}
      {user && (
  <Link to={user.role === 'admin' ? '/admin' : '/dashboard'}>Dashboard</Link>
)}
    </div>
  );
}