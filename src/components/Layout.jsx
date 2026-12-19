import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import { FiLogOut } from "react-icons/fi";
import { useAuth } from "../context/AuthContext";
import Avatar from "./Avatar";

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const link = ({ isActive }) =>
    `rounded-lg px-3 py-1.5 text-sm font-medium ${isActive ? "bg-brand text-white" : "text-muted hover:text-ink"}`;

  return (
    <>
      <header className="sticky top-0 z-20 border-b border-line bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-3 px-4 py-3">
          <Link to="/" className="text-lg font-bold text-brand">Route Posts</Link>
          <nav className="flex items-center gap-1">
            <NavLink to="/" end className={link}>Home</NavLink>
            <NavLink to="/profile" className={link}>Profile</NavLink>
            <Link to="/profile" aria-label="My profile" className="ml-2"><Avatar user={user} size={32} /></Link>
            <button className="btn-ghost" onClick={() => { logout(); navigate("/login"); }} aria-label="Log out">
              <FiLogOut /> <span className="hidden sm:inline">Log out</span>
            </button>
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-3xl px-4 py-6"><Outlet /></main>
    </>
  );
}
