
import { Link } from "react-router-dom";
import {
  FileText,
  Clock,
  Settings,
  Layers,
  X,
  Database,
  LogIn,
  UserPlus,
  PenTool,
  LogOut,
} from "lucide-react";
import "../../styles/Sidebar.css";

export default function Sidebar({
  activeNav,
  onSelectNav,
  totalNotes,
  recentCount,
  connectionStatus,
  isOpen,
  onClose,
  isAuthenticated,
  onLogout,
}) {
  const navItems = [
    { id: "all", label: "All Notes", icon: FileText, badge: totalNotes },
    { id: "recent", label: "Recent Notes", icon: Clock, badge: recentCount },
    { id: "settings", label: "Settings", icon: Settings },
  ];

  const handleNavClick = (id) => {
    onSelectNav(id);
    onClose();
  };

  return (
    <>
      {isOpen && (
        <div className="sidebar-backdrop" onClick={onClose} aria-hidden="true" />
      )}

      <aside
        className={`sidebar ${isOpen ? "sidebar--open" : ""}`}
        aria-label="Primary Navigation"
      >
        <div className="sidebar__header">
          <div className="sidebar__brand">
            <div className="sidebar__logo" aria-hidden="true">
              <Layers size={20} strokeWidth={2.2} />
            </div>
            <div className="sidebar__brand-text">
              <span className="sidebar__title">NotesFlow</span>
              <span className="sidebar__subtitle">Workspace</span>
            </div>
          </div>

          <button
            type="button"
            className="sidebar__close-btn"
            onClick={onClose}
            aria-label="Close navigation menu"
          >
            <X size={18} />
          </button>
        </div>

        <div className="sidebar__section-label">Navigation</div>

        <nav className="sidebar__nav">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeNav === item.id;

            return (
              <button
                key={item.id}
                type="button"
                className={`sidebar__nav-item ${
                  isActive ? "sidebar__nav-item--active" : ""
                }`}
                onClick={() => handleNavClick(item.id)}
                aria-current={isActive ? "page" : undefined}
              >
                <span className="sidebar__nav-left">
                  <Icon size={18} strokeWidth={2} />
                  <span>{item.label}</span>
                </span>

                {typeof item.badge === "number" && (
                  <span className="sidebar__badge">{item.badge}</span>
                )}
              </button>
            );
          })}

          <Link
            to="/drawing-notes"
            className="sidebar__nav-item"
            style={{ textDecoration: "none" }}
            onClick={onClose}
          >
            <span className="sidebar__nav-left">
              <PenTool size={18} />
              <span>Drawing Notes</span>
            </span>
          </Link>
        </nav>

        <div className="sidebar__footer">
          <div className="sidebar__summary-card">
            <div className="sidebar__summary-top">
              <span className="sidebar__summary-label">Total Notes</span>
              <Database size={15} className="sidebar__summary-icon" />
            </div>

            <div className="sidebar__summary-count">{totalNotes}</div>

            <div className="sidebar__connection">
              <span
                className={`status-dot status-dot--${connectionStatus}`}
                aria-hidden="true"
              />
              <span className="sidebar__connection-text">
                {connectionStatus === "connected" && "PostgreSQL synced"}
                {connectionStatus === "syncing" && "Syncing with API..."}
                {connectionStatus === "error" && "Backend disconnected"}
              </span>
            </div>
          </div>

          <div className="sidebar__auth-links">
            {isAuthenticated ? (
              <button
                type="button"
                className="sidebar__auth-link"
                onClick={onLogout}
              >
                <LogOut size={15} />
                <span>Logout</span>
              </button>
            ) : (
              <>
                <Link
                  to="/login"
                  className="sidebar__auth-link"
                  onClick={onClose}
                >
                  <LogIn size={15} />
                  <span>Sign in</span>
                </Link>

                <Link
                  to="/register"
                  className="sidebar__auth-link"
                  onClick={onClose}
                >
                  <UserPlus size={15} />
                  <span>Register</span>
                </Link>
              </>
            )}
          </div>
        </div>
      </aside>
    </>
  );
}
