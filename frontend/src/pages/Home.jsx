import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import logo from "../assets/UCU.jpeg";

export default function Home() {
  const { user } = useAuth();

  return (
    <main className="container">
      <img
        src={logo}
        alt="Uganda Christian University logo"
        style={{ height: 150, display: "block", margin: "0 auto 30px" }}
      />
      <h2>UCU Campus Lost and Found</h2> 
      <p>Report a lost item or check if someone has found it.</p>

      {user ? (
        <>
          <p>Welcome back, {user.name || user.email}.</p>
          <Link to="/report">Report an item</Link>
          {" | "}
          <Link to="/my-reports">My reports</Link>
        </>
      ) : (
        <>
          <Link to="/login">Login</Link>
          {" | "}
          <Link to="/register">Register</Link>
        </>
      )}
    </main>
  );
}