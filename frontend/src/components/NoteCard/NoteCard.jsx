import { Pencil, Trash2, ArrowUpRight, Clock } from "lucide-react";
import "../../styles/NoteCard.css";

function formatTimestamp(note) {
  const rawDate =
    note.updated_at || note.updatedAt || note.created_at || note.createdAt;
  if (!rawDate) return null;
  const parsed = new Date(rawDate);
  if (Number.isNaN(parsed.getTime())) return null;
  return parsed.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function countWords(text) {
  const trimmed = (text || "").trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).length;
}

export default function NoteCard({ note, viewMode, onEdit, onDelete }) {
  const timestamp = formatTimestamp(note);
  const words = countWords(note.content);

  const handleCardKeyDown = (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      onEdit(note);
    }
  };

  return (
    <article
      className={`note-card ${
        viewMode === "list" ? "note-card--list" : "note-card--grid"
      }`}
      onClick={() => onEdit(note)}
      onKeyDown={handleCardKeyDown}
      tabIndex={0}
      role="button"
      aria-label={`Open note ${note.title}`}
    >
      <div className="note-card__main">
        <div className="note-card__top">
          <span className="note-card__tag mono-meta">
            {timestamp ? (
              <>
                <Clock size={11} strokeWidth={1.6} aria-hidden="true" />
                <span>{timestamp}</span>
              </>
            ) : (
              <span>Note #{note.id}</span>
            )}
          </span>

          <div
            className="note-card__actions"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              className="note-card__action-btn"
              onClick={() => onEdit(note)}
              aria-label={`Edit ${note.title}`}
              title="Edit note"
            >
              <Pencil size={13} strokeWidth={1.6} />
            </button>

            <button
              type="button"
              className="note-card__action-btn note-card__action-btn--delete"
              onClick={() => onDelete(note)}
              aria-label={`Delete ${note.title}`}
              title="Delete note"
            >
              <Trash2 size={13} strokeWidth={1.6} />
            </button>
          </div>
        </div>

        <h3 className="note-card__title">{note.title}</h3>
        <p className="note-card__preview">{note.content}</p>
      </div>

      <div className="note-card__footer">
        <span className="note-card__words mono-meta">
          {words} {words === 1 ? "word" : "words"}
        </span>

        {viewMode === "list" ? (
          <div
            className="note-card__list-actions"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              className="note-card__action-btn"
              onClick={() => onEdit(note)}
              aria-label={`Edit ${note.title}`}
              title="Edit note"
            >
              <Pencil size={13} strokeWidth={1.6} />
            </button>

            <button
              type="button"
              className="note-card__action-btn note-card__action-btn--delete"
              onClick={() => onDelete(note)}
              aria-label={`Delete ${note.title}`}
              title="Delete note"
            >
              <Trash2 size={13} strokeWidth={1.6} />
            </button>
          </div>
        ) : (
          <span className="note-card__open" aria-hidden="true">
            <span>Open</span>
            <ArrowUpRight size={13} strokeWidth={1.7} />
          </span>
        )}
      </div>
    </article>
  );
}
