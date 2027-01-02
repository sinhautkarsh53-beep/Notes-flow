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
        {isSearchResult ? (
          <SearchX size={20} strokeWidth={1.6} />
        ) : (
          <FilePlus2 size={20} strokeWidth={1.6} />
        )}
      </div>

      <h3 className="empty-state__title">
        {isSearchResult ? "No matching notes" : "No notes yet"}
      </h3>

      <p className="empty-state__description">
        {isSearchResult
          ? `Nothing matched "${searchQuery}". Try another keyword or clear your search filter.`
          : "Create your first note to capture ideas, meeting summaries, or project drafts."}
      </p>

      {isSearchResult ? (
        <button
          type="button"
          className="dash-btn dash-btn--secondary"
          onClick={onClearSearch}
        >
          <RotateCcw size={15} strokeWidth={1.6} />
          <span>Clear search</span>
        </button>
      ) : (
        <button
          type="button"
          className="dash-btn dash-btn--primary"
          onClick={onCreateNote}
        >
          <Plus size={15} strokeWidth={1.8} />
          <span>Create note</span>
        </button>
      )}
    </div>
  );
}
