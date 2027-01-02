import { Menu, Plus, RefreshCw } from "lucide-react";
import SearchBar from "../SearchBar/SearchBar";
import "../../styles/Navbar.css";

const VIEW_LABELS = {
  overview: "Overview",
  all: "All Notes",
  recent: "Recent Notes",
  audio: "Audio Notes",
  video: "Video Notes",
  settings: "Settings",
};

export default function Navbar({
  activeNav,
  onOpenSidebar,
  onNewNote,
  onRefresh,
  isRefreshing,
  searchQuery,
  onSearchChange,
  onSearchClear,
  resultCount,
  totalCount,
}) {
  const showSearch =
    activeNav === "overview" || activeNav === "all" || activeNav === "recent";

  return (
    <header className="navbar">
      <div className="navbar__left">
        <button
          type="button"
          className="navbar__menu-btn"
          onClick={onOpenSidebar}
          aria-label="Open navigation menu"
        >
          <Menu size={18} strokeWidth={1.6} />
        </button>

        <div className="navbar__breadcrumb">
          <span className="navbar__workspace">NotesFlow</span>
          <span className="navbar__separator" aria-hidden="true">
            /
          </span>
          <span className="navbar__current">
            {VIEW_LABELS[activeNav] || "Workspace"}
          </span>
        </div>
      </div>

      {showSearch && (
        <div className="navbar__search">
          <SearchBar
            value={searchQuery}
            onChange={onSearchChange}
            onClear={onSearchClear}
            resultCount={resultCount}
            totalCount={totalCount}
          />
        </div>
      )}

      <div className="navbar__right">
        <button
          type="button"
          className="navbar__icon-btn"
          onClick={onRefresh}
          disabled={isRefreshing}
          title="Refresh notes"
          aria-label="Refresh notes"
        >
          <RefreshCw
            size={16}
            strokeWidth={1.6}
            className={isRefreshing ? "spin" : ""}
          />
        </button>

        <button
          type="button"
          className="navbar__primary-btn"
          onClick={onNewNote}
        >
          <Plus size={16} strokeWidth={1.9} />
          <span>New Note</span>
        </button>
      </div>
    </header>
  );
}
