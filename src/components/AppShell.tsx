import { NavLink, Outlet } from "react-router-dom";
import { useMe, useLogout, useNotifications } from "../hooks/useBeliefAtlas";

const navItems = [
  { to: "/", label: "Home" },
  { to: "/explore", label: "Explore" },
  { to: "/systems", label: "Systems" },
  { to: "/atlas", label: "Atlas" },
  { to: "/compare", label: "Compare" },
  { to: "/communities", label: "Communities" },
];

export function AppShell() {
  const me = useMe();
  const logout = useLogout();
  const notifications = useNotifications(Boolean(me.data));
  const unreadCount = notifications.data?.filter((item) => !item.readAt).length ?? 0;

  return (
    <div className="app-shell">
      <header className="top-nav">
        <NavLink to="/" className="brand">
          Belief Atlas
        </NavLink>
        <nav className="top-nav-links">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) => (isActive ? "nav-link active" : "nav-link")}
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
        <NavLink to="/search" className="search-pill">
          Search concepts, pages, and communities
        </NavLink>
        {me.data ? (
          <div className="auth-nav">
            <NavLink to="/create/system" className="nav-link">
              Create
            </NavLink>
            <NavLink to="/notifications" className="nav-link">
              Notifications{unreadCount ? ` (${unreadCount})` : ""}
            </NavLink>
            <NavLink to="/dashboard" className="nav-link">
              {me.data.profile.displayName}
            </NavLink>
            <button
              type="button"
              className="button button-secondary"
              onClick={() => logout.mutate()}
            >
              Logout
            </button>
          </div>
        ) : (
          <div className="auth-nav">
            <NavLink to="/create/system" className="nav-link">
              Create
            </NavLink>
            <NavLink to="/login" className="nav-link">
              Login
            </NavLink>
            <NavLink to="/register" className="nav-link active">
              Register
            </NavLink>
          </div>
        )}
      </header>

      <main className="page-frame">
        <Outlet />
      </main>
    </div>
  );
}
