import { NavLink, Outlet } from "react-router-dom";

const navItems = [
  { to: "/", label: "Home" },
  { to: "/explore", label: "Explore" },
  { to: "/systems", label: "Systems" },
  { to: "/atlas", label: "Atlas" },
  { to: "/compare", label: "Compare" },
  { to: "/communities", label: "Communities" },
  { to: "/create/system", label: "Create" },
];

export function AppShell() {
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
      </header>

      <main className="page-frame">
        <Outlet />
      </main>
    </div>
  );
}
