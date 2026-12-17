import { NavLink } from "react-router-dom";

export default function Navbar({ user, onLogout }) {
  return (
    <header className="navbar">
      <div className="logo">✓ TaskFlow</div>
      <nav>
        <NavLink to="/" end>Home</NavLink>
        <NavLink to="/tasks">Tasks</NavLink>
        <NavLink to="/completed">Completed</NavLink>
        <NavLink to="/about">About</NavLink>
      </nav>
      <div className="nav-account">
        <span className="nav-greeting">Hi, {user?.name?.split(" ")[0]}</span>
        <button type="button" className="logout-button" onClick={onLogout}>Log out</button>
      </div>
    </header>
  );
}
