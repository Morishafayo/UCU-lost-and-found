import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Home() {
  const { user } = useAuth();

  return (
    <div style={{ maxWidth: 700, margin: "40px auto", padding: 16, textAlign: "center" }}>
      <h1>UCU Campus Lost and Found</h1>
      <p>Lost something on campus? Found something that isn't yours? Report it here and help it get back to its owner.</p>
      {user ? (
        <Link to="/report">Report an item</Link>
      ) : (
        <>
          <Link to="/login">Login</Link> or <Link to="/register">Register</Link> to get started.
        </>
      )}
    </div>
  );
}