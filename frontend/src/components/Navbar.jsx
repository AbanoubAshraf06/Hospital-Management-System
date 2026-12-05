import { useState } from "react";
import { NavLink } from "react-router-dom";
import "./Navbar.css";

function Navbar({
  brandTitle = "HMS Portal",
  brandSubtitle = "Hospital System",
  userInfo = { name: "User", role: "Staff" },
  sections = [],
  onLogout,
}) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const initials = (userInfo?.name || "U")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("");

  return (
    <>
      <button
        type="button"
        className="navbar-mobile-toggle"
        aria-label="Toggle navigation menu"
        aria-expanded={mobileOpen}
        onClick={() => setMobileOpen((prev) => !prev)}
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
          <path d="M4 6h16M4 12h16M4 18h16" />
        </svg>
        <span>Menu</span>
      </button>

      {mobileOpen && (
        <div
          className="navbar-backdrop"
          onClick={() => setMobileOpen(false)}
          aria-hidden="true"
        />
      )}

      <aside className={`navbar-sidebar ${mobileOpen ? "navbar-sidebar--open" : ""}`}>
        <div className="navbar-brand">
          <div className="navbar-brand-icon" aria-hidden="true">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M2 12h4l2.5-7 5 14 2.5-7H22" />
            </svg>
          </div>
          <div className="navbar-brand-text">
            <h2 className="navbar-brand-title">{brandTitle}</h2>
            <span className="navbar-brand-subtitle">{brandSubtitle}</span>
          </div>
          <button
            type="button"
            className="navbar-close-btn"
            aria-label="Close navigation menu"
            onClick={() => setMobileOpen(false)}
          >
            &times;
          </button>
        </div>

        <nav className="navbar-nav" aria-label={`${brandTitle} navigation`}>
          {sections.map((section) => (
            <div className="navbar-group" key={section.title || "default"}>
              {section.title && <div className="navbar-group-title">{section.title}</div>}
              <ul className="navbar-list">
                {section.items.map((item) => (
                  <li key={item.to}>
                    <NavLink
                      to={item.to}
                      end={item.end}
                      className={({ isActive }) =>
                        `navbar-link ${isActive ? "navbar-link--active" : ""}`
                      }
                      onClick={() => setMobileOpen(false)}
                    >
                      {item.icon && <span className="navbar-link-icon">{item.icon}</span>}
                      <span className="navbar-link-label">{item.label}</span>
                    </NavLink>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>

        <div className="navbar-footer">
          <div className="navbar-user">
            <div className="navbar-avatar" aria-hidden="true">
              {initials}
            </div>
            <div className="navbar-user-meta">
              <span className="navbar-user-name">{userInfo?.name || "User"}</span>
              <span className="navbar-user-role">{userInfo?.role || "Role"}</span>
            </div>
          </div>

          {onLogout && (
            <button type="button" className="navbar-logout-btn" onClick={onLogout}>
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                <polyline points="16 17 21 12 16 7" />
                <line x1="21" y1="12" x2="9" y2="12" />
              </svg>
              <span>Logout</span>
            </button>
          )}
        </div>
      </aside>
    </>
  );
}

export default Navbar;
