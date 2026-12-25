import { useEffect } from "react";
import { AlertTriangle, Loader2, Trash2, X } from "lucide-react";
import "../../styles/Modal.css";

export default function DeleteConfirmModal({
  note,
  onConfirm,
  onCancel,
  isDeleting,
  error,
}) {
  useEffect(() => {
    if (!note) return;
    const handleKeyDown = (e) => {
      if (e.key === "Escape" && !isDeleting) {
        onCancel();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [note, isDeleting, onCancel]);

  if (!note) return null;

  return (
    <div
      className="modal-overlay"
      onClick={() => !isDeleting && onCancel()}
      role="dialog"
      aria-modal="true"
      aria-labelledby="delete-modal-title"
    >
      <div
        className="modal-card confirm-modal"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="confirm-modal__header">
          <div className="confirm-modal__icon" aria-hidden="true">
            <AlertTriangle size={22} />
          </div>
          <button
            type="button"
            className="modal-close-btn"
            onClick={onCancel}
            disabled={isDeleting}
            aria-label="Cancel deletion"
          >
            <X size={18} />
          </button>
        </div>

        <h2 id="delete-modal-title" className="confirm-modal__title">
          Delete this note?
        </h2>
        <p className="confirm-modal__desc">
          You are about to permanently delete{" "}
          <strong>“{note.title}”</strong> from PostgreSQL. This action cannot be
          undone.
        </p>

        {error && (
          <div className="form-alert" role="alert">
            <span>{error}</span>
          </div>
        )}

        <div className="confirm-modal__actions">
          <button
            type="button"
            className="btn btn--secondary"
            onClick={onCancel}
            disabled={isDeleting}
          >
            Cancel
          </button>
          <button
            type="button"
            className="btn btn--danger"
            onClick={onConfirm}
            disabled={isDeleting}
          >
            {isDeleting ? (
              <>
                <Loader2 size={16} className="spin" />
                <span>Deleting...</span>
              </>
            ) : (
              <>
                <Trash2 size={16} />
                <span>Delete Note</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
