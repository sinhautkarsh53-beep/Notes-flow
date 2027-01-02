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
      nextErrors.title = "Title is required.";
    }
    if (!content.trim()) {
      nextErrors.content = "Content is required.";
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

  const wordCount = content.trim() ? content.trim().split(/\s+/).length : 0;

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
              {isEditing ? "Edit note" : "New note"}
            </h2>
            <span className="note-editor__meta mono-meta">
              {wordCount} {wordCount === 1 ? "word" : "words"}
            </span>
          </div>

          <button
            type="button"
            className="modal-close-btn"
            onClick={onClose}
            disabled={isSaving}
            aria-label="Close editor"
          >
            <X size={18} strokeWidth={1.5} />
          </button>
        </div>

        <form className="note-editor__form" onSubmit={handleSubmit} noValidate>
          {serverError && (
            <div className="form-alert" role="alert">
              <AlertCircle size={16} strokeWidth={1.5} />
              <span>{serverError}</span>
            </div>
          )}

          <div className="form-field">
            <div className="form-field__label-row">
              <label htmlFor="note-title-input" className="form-label">
                Title
              </label>
              <span className="form-hint mono-meta">
                {title.trim().length} chars
              </span>
            </div>
            <input
              ref={titleInputRef}
              id="note-title-input"
              type="text"
              className={`form-input form-input--title ${
                errors.title ? "form-input--error" : ""
              }`}
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (errors.title) setErrors((prev) => ({ ...prev, title: "" }));
              }}
              placeholder="Note title"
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
            </div>
            <textarea
              id="note-content-input"
              className={`form-textarea ${
                errors.content ? "form-input--error" : ""
              }`}
              rows={9}
              value={content}
              onChange={(e) => {
                setContent(e.target.value);
                if (errors.content)
                  setErrors((prev) => ({ ...prev, content: "" }));
              }}
              onKeyDown={handleTextareaKeyDown}
              placeholder="Write your note"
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
              <kbd className="kbd">Ctrl</kbd>
              <span aria-hidden="true">+</span>
              <kbd className="kbd">Enter</kbd>
              <span>to save</span>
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
                    <Loader2 size={16} strokeWidth={1.5} className="spin" />
                    <span>Saving</span>
                  </>
                ) : (
                  <>
                    <Save size={16} strokeWidth={1.5} />
                    <span>{isEditing ? "Save changes" : "Save note"}</span>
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
