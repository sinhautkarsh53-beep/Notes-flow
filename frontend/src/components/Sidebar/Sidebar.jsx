import { Link } from "react-router-dom";
import {
  LayoutDashboard,
  FileText,
  Clock,
  Settings,
  Layers,
  X,
  LogIn,
  UserPlus,
  PenTool,
  Mic,
  Video,
  LogOut,
} from "lucide-react";
import "../../styles/Sidebar.css";

function getUserInitial(email) {
  if (!email) return "U";
  return email.trim().charAt(0).toUpperCase();
}

export default function Sidebar({
  activeNav,
  onSelectNav,
  totalNotes,
  recentCount,
  isOpen,
  onClose,
  isAuthenticated,
  currentUser,
  onLogout,
}) {
  const workspaceItems = [
    { id: "overview", label: "Overview", icon: LayoutDashboard },
    { id: "all", label: "All Notes", icon: FileText, count: totalNotes },
    { id: "recent", label: "Recent Notes", icon: Clock, count: recentCount },
  ];

  const handleNavClick = (id) => {
    onSelectNav(id);
    onClose();
  };

  return (
    <>
      {isOpen && (
        <div
          className="sidebar-backdrop"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside
        className={`sidebar ${isOpen ? "sidebar--open" : ""}`}
        aria-label="Primary navigation"
      >
        <div className="sidebar__header">
          <div className="sidebar__brand">
            <div className="brand-mark" aria-hidden="true">
              <Layers size={16} strokeWidth={1.7} />
            </div>
            <div className="sidebar__brand-text">
              <span className="sidebar__title">NotesFlow</span>
              <span className="sidebar__tag">Knowledge Space</span>
            </div>
          </div>

          <button
            type="button"
            className="sidebar__close-btn"
            onClick={onClose}
            aria-label="Close navigation menu"
          >
            <X size={18} strokeWidth={1.6} />
          </button>
        </div>

        <div className="sidebar__body">
          <div className="sidebar__group">
            <div className="sidebar__section-label">Workspace</div>
            <nav className="sidebar__nav">
              {workspaceItems.map((item) => {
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
                      <span className="sidebar__icon-box" aria-hidden="true">
                        <Icon size={16} strokeWidth={1.65} />
                      </span>
                      <span>{item.label}</span>
                    </span>

                    {typeof item.count === "number" && (
                      <span className="sidebar__count mono-meta">
                        {item.count}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>
          </div>

          <div className="sidebar__group">
            <div className="sidebar__section-label">Formats &amp; Studio</div>
            <nav className="sidebar__nav">
              <Link
                to="/drawing-notes"
                className="sidebar__nav-item sidebar__nav-link"
                onClick={onClose}
              >
                <span className="sidebar__nav-left">
                  <span className="sidebar__icon-box" aria-hidden="true">
                    <PenTool size={16} strokeWidth={1.65} />
                  </span>
                  <span>Drawing Notes</span>
                </span>
              </Link>

              <button
                type="button"
                className={`sidebar__nav-item ${
                  activeNav === "audio" ? "sidebar__nav-item--active" : ""
                }`}
                onClick={() => handleNavClick("audio")}
                aria-current={activeNav === "audio" ? "page" : undefined}
              >
                <span className="sidebar__nav-left">
                  <span className="sidebar__icon-box" aria-hidden="true">
                    <Mic size={16} strokeWidth={1.65} />
                  </span>
                  <span>Audio Notes</span>
                </span>
                <span className="sidebar__pill">Soon</span>
              </button>

              <button
                type="button"
                className={`sidebar__nav-item ${
                  activeNav === "video" ? "sidebar__nav-item--active" : ""
                }`}
                onClick={() => handleNavClick("video")}
                aria-current={activeNav === "video" ? "page" : undefined}
              >
                <span className="sidebar__nav-left">
                  <span className="sidebar__icon-box" aria-hidden="true">
                    <Video size={16} strokeWidth={1.65} />
                  </span>
                  <span>Video Notes</span>
                </span>
                <span className="sidebar__pill">Soon</span>
              </button>
            </nav>
          </div>

          <div className="sidebar__group">
            <div className="sidebar__section-label">Preferences</div>
            <nav className="sidebar__nav">
              <button
                type="button"
                className={`sidebar__nav-item ${
                  activeNav === "settings" ? "sidebar__nav-item--active" : ""
                }`}
                onClick={() => handleNavClick("settings")}
                aria-current={activeNav === "settings" ? "page" : undefined}
              >
                <span className="sidebar__nav-left">
                  <span className="sidebar__icon-box" aria-hidden="true">
                    <Settings size={16} strokeWidth={1.65} />
                  </span>
                  <span>Settings</span>
                </span>
              </button>
            </nav>
          </div>
        </div>

        <div className="sidebar__footer">
          <div className="sidebar__profile-card">
            {isAuthenticated ? (
              <>
                <div className="sidebar__profile-row">
                  <div className="sidebar__avatar" aria-hidden="true">
                    {getUserInitial(currentUser?.email)}
                  </div>
                  <div className="sidebar__profile-info">
                    <span className="sidebar__profile-name">
                      {currentUser?.email
                        ? currentUser.email.split("@")[0]
                        : "Signed in"}
                    </span>
                    {currentUser?.email && (
                      <span
                        className="sidebar__profile-email"
                        title={currentUser.email}
                      >
                        {currentUser.email}
                      </span>
                    )}
                  </div>
                </div>

                <button
                  type="button"
                  className="sidebar__logout-btn"
                  onClick={onLogout}
                >
                  <LogOut size={14} strokeWidth={1.7} />
                  <span>Log out</span>
                </button>
              </>
            ) : (
              <div className="sidebar__auth-links">
                <Link
                  to="/login"
                  className="sidebar__auth-link"
                  onClick={onClose}
                >
                  <LogIn size={14} strokeWidth={1.6} />
                  <span>Sign in</span>
                </Link>

                <Link
                  to="/register"
                  className="sidebar__auth-link"
                  onClick={onClose}
                >
                  <UserPlus size={14} strokeWidth={1.6} />
                  <span>Register</span>
                </Link>
              </div>
            )}
          </div>
        </div>
      </aside>
    </>
  );
}
