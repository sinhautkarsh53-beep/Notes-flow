import { FilePlus2, SearchX, Plus, RotateCcw } from "lucide-react";
import "../../styles/EmptyState.css";

export default function EmptyState({
  isSearchResult,
  searchQuery,
  onCreateNote,
  onClearSearch,
}) {
  return (
    <div className="empty-state">
      <div className="empty-state__icon" aria-hidden="true">
        {isSearchResult ? <SearchX size={28} /> : <FilePlus2 size={28} />}
      </div>

      <h3 className="empty-state__title">
        {isSearchResult ? "No matching notes found" : "Your workspace is empty"}
      </h3>

      <p className="empty-state__description">
        {isSearchResult
          ? `No notes matched "${searchQuery}". Try a different keyword or clear the search filter.`
          : "Create your first note to capture ideas, study topics, or project tasks directly in PostgreSQL."}
      </p>

      {isSearchResult ? (
        <button
          type="button"
          className="btn btn--secondary"
          onClick={onClearSearch}
        >
          <RotateCcw size={16} />
          <span>Clear Search</span>
        </button>
      ) : (
        <button
          type="button"
          className="btn btn--primary"
          onClick={onCreateNote}
        >
          <Plus size={16} />
          <span>Create First Note</span>
        </button>
      )}
    </div>
  );
}
