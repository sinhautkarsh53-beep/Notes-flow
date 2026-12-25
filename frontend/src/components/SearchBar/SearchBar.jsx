import { Search, X } from "lucide-react";
import "../../styles/SearchBar.css";

export default function SearchBar({
  value,
  onChange,
  onClear,
  resultCount,
  totalCount,
}) {
  return (
    <div className="searchbar">
      <Search size={17} className="searchbar__icon" aria-hidden="true" />
      <input
        type="search"
        className="searchbar__input"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Search notes by title or content..."
        aria-label="Search notes by title or content"
      />
      {value ? (
        <div className="searchbar__actions">
          <span className="searchbar__count">
            {resultCount} of {totalCount}
          </span>
          <button
            type="button"
            className="searchbar__clear"
            onClick={onClear}
            aria-label="Clear search"
          >
            <X size={15} />
          </button>
        </div>
      ) : null}
    </div>
  );
}
