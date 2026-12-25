import { Pencil, Trash2, Calendar, Hash } from "lucide-react";
import "../../styles/NoteCard.css";

function formatOptionalDate(note) {
  const rawDate = note.created_at || note.createdAt;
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

export default function NoteCard({
  note,
  viewMode,
  onEdit,
  onDelete,
}) {
  const createdDate = formatOptionalDate(note);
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
      aria-label={`Edit note ${note.title}`}
    >
      <div className="note-card__body">
        <div className="note-card__meta-top">
          <span className="note-card__id">
            <Hash size={12} />
            {note.id}
          </span>
          {createdDate && (
            <span className="note-card__date">
              <Calendar size={12} />
              {createdDate}
            </span>
          )}
        </div>

        <h3 className="note-card__title">{note.title}</h3>
        <p className="note-card__preview">{note.content}</p>
      </div>

      <div className="note-card__footer">
        <span className="note-card__words">
          {words} {words === 1 ? "word" : "words"}
        </span>

        <div
          className="note-card__actions"
          onClick={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            className="note-card__action-btn note-card__action-btn--edit"
            onClick={() => onEdit(note)}
            aria-label={`Edit ${note.title}`}
            title="Edit note"
          >
            <Pencil size={15} />
            <span>Edit</span>
          </button>

          <button
            type="button"
            className="note-card__action-btn note-card__action-btn--delete"
            onClick={() => onDelete(note)}
            aria-label={`Delete ${note.title}`}
            title="Delete note"
          >
            <Trash2 size={15} />
            <span>Delete</span>
          </button>
        </div>
      </div>
    </article>
  );
}
