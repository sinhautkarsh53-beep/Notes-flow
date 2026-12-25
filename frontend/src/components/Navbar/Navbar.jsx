import { Menu, Plus, RefreshCw } from "lucide-react";
import "../../styles/Navbar.css";

const VIEW_LABELS = {
  all: "All Notes",
  recent: "Recent Notes",
  settings: "Settings",
};

export default function Navbar({
  activeNav,
  onOpenSidebar,
  onNewNote,
  onRefresh,
  isRefreshing,
  connectionStatus,
}) {
  return (
    <header className="navbar">
      <div className="navbar__left">
        <button
          type="button"
          className="navbar__menu-btn"
          onClick={onOpenSidebar}
          aria-label="Open navigation menu"
        >
          <Menu size={20} />
        </button>

        <div className="navbar__breadcrumb">
          <span className="navbar__workspace">NotesFlow</span>
          <span className="navbar__separator" aria-hidden="true">
            /
          </span>
          <span className="navbar__current">
            {VIEW_LABELS[activeNav] || "Dashboard"}
          </span>
        </div>
      </div>

      <div className="navbar__right">
        <div
          className={`navbar__status-pill navbar__status-pill--${connectionStatus}`}
          title="Express API Status (http://localhost:3000)"
        >
          <span className={`status-dot status-dot--${connectionStatus}`} />
          <span className="navbar__status-label">
            {connectionStatus === "connected" && "API Online"}
            {connectionStatus === "syncing" && "Syncing"}
            {connectionStatus === "error" && "API Offline"}
          </span>
        </div>

        <button
          type="button"
          className="btn btn--ghost btn--icon"
          onClick={onRefresh}
          disabled={isRefreshing}
          title="Refresh notes from PostgreSQL"
          aria-label="Refresh notes"
        >
          <RefreshCw
            size={17}
            className={isRefreshing ? "spin" : ""}
          />
        </button>

        <button
          type="button"
          className="btn btn--primary navbar__create-btn"
          onClick={onNewNote}
        >
          <Plus size={17} strokeWidth={2.3} />
          <span>New Note</span>
        </button>
      </div>
    </header>
  );
}
