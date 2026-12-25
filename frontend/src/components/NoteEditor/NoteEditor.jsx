import { useState, useEffect, useRef } from "react";
import { X, Save, AlertCircle, Loader2 } from "lucide-react";
import NoteSummaryPanel from "./NoteSummaryPanel";
import "../../styles/NoteEditor.css";

export default function NoteEditor({
  isOpen,
  note,
  onSave,
  onClose,
  isSaving,
  serverError,
}) {
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [errors, setErrors] = useState({});
  const titleInputRef = useRef(null);

  const isEditing = Boolean(note);

  useEffect(() => {
    if (isOpen) {
      setTitle(note?.title ?? "");
      setContent(note?.content ?? "");
      setErrors({});
      setTimeout(() => {
        titleInputRef.current?.focus();
      }, 40);
    }
  }, [isOpen, note]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === "Escape" && !isSaving) {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, isSaving, onClose]);

  if (!isOpen) return null;

  const validate = () => {
    const nextErrors = {};
    if (!title.trim()) {
      nextErrors.title = "Title is required and cannot be empty.";
    }
    if (!content.trim()) {
      nextErrors.content = "Content is required and cannot be empty.";
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate() || isSaving) return;
    await onSave({
      title: title.trim(),
      content: content.trim(),
    });
  };

  const handleTextareaKeyDown = (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
      handleSubmit(e);
    }
  };

  return (
    <div
      className="modal-overlay"
      onClick={() => !isSaving && onClose()}
      role="dialog"
      aria-modal="true"
      aria-labelledby="note-editor-heading"
    >
      <div
        className="modal-card note-editor"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="note-editor__header">
          <div className="note-editor__heading-group">
            <h2 id="note-editor-heading" className="note-editor__title">
              {isEditing ? "Edit Note" : "Create New Note"}
            </h2>
            {isEditing && (
              <span className="note-editor__badge">Note #{note.id}</span>
            )}
          </div>

          <button
            type="button"
            className="modal-close-btn"
            onClick={onClose}
            disabled={isSaving}
            aria-label="Close editor"
          >
            <X size={18} />
          </button>
        </div>

        <form className="note-editor__form" onSubmit={handleSubmit} noValidate>
          {serverError && (
            <div className="form-alert" role="alert">
              <AlertCircle size={16} />
              <span>{serverError}</span>
            </div>
          )}

          <div className="form-field">
            <div className="form-field__label-row">
              <label htmlFor="note-title-input" className="form-label">
                Title
              </label>
              <span className="form-hint">{title.trim().length} chars</span>
            </div>
            <input
              ref={titleInputRef}
              id="note-title-input"
              type="text"
              className={`form-input ${errors.title ? "form-input--error" : ""}`}
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (errors.title) setErrors((prev) => ({ ...prev, title: "" }));
              }}
              placeholder="e.g. System Architecture Decisions"
              disabled={isSaving}
            />
            {errors.title && (
              <p className="form-error" role="alert">
                {errors.title}
              </p>
            )}
          </div>

          <div className="form-field">
            <div className="form-field__label-row">
              <label htmlFor="note-content-input" className="form-label">
                Content
              </label>
              <span className="form-hint">
                {content.trim() ? content.trim().split(/\s+/).length : 0} words
              </span>
            </div>
            <textarea
              id="note-content-input"
              className={`form-textarea ${
                errors.content ? "form-input--error" : ""
              }`}
              rows={8}
              value={content}
              onChange={(e) => {
                setContent(e.target.value);
                if (errors.content)
                  setErrors((prev) => ({ ...prev, content: "" }));
              }}
              onKeyDown={handleTextareaKeyDown}
              placeholder="Write your thoughts, meeting notes, or technical specs..."
              disabled={isSaving}
            />
            {errors.content && (
              <p className="form-error" role="alert">
                {errors.content}
              </p>
            )}
          </div>

          <div className="note-editor__footer">
            <span className="note-editor__shortcut">
              Tip: Press Ctrl + Enter to save
            </span>

            <div className="note-editor__actions">
              <button
                type="button"
                className="btn btn--secondary"
                onClick={onClose}
                disabled={isSaving}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="btn btn--primary"
                disabled={isSaving}
              >
                {isSaving ? (
                  <>
                    <Loader2 size={16} className="spin" />
                    <span>Saving...</span>
                  </>
                ) : (
                  <>
                    <Save size={16} />
                    <span>{isEditing ? "Save Changes" : "Save Note"}</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </form>

        {isEditing && note?.id && (
          <NoteSummaryPanel
            noteId={note.id}
            hasUnsavedChanges={
              content.trim() !== (note.content || "").trim()
            }
            disabled={isSaving}
          />
        )}
      </div>
    </div>
  );
}
