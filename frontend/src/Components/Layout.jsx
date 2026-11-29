import { NavLink, Outlet, useNavigate } from "react-router-dom";
import "./Layout.css";

export default function Layout() {
  const navigate = useNavigate();

  const logout = () => {
    localStorage.removeItem("token");
    navigate("/login");
  };

  return (
    <div className="app">
      <aside className="sidebar">
        <NavLink to="/" end>Home</NavLink>
      
      </aside>

      <div className="main">
        <header className="topbar">
        </header>
        <div className="content">
          <Outlet />
        </div>
      </div>
    </div>
  );
}