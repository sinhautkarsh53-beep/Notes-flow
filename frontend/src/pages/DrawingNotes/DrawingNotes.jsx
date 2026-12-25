import { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  Layers,
  FilePlus2,
  RefreshCw,
  PenTool,
  X,
  Trash2,
  AlertTriangle,
  Loader2,
} from "lucide-react";
import {
  getDrawings,
  createDrawing,
  updateDrawing,
  deleteDrawing,
} from "../../services/drawingsApi";
import DrawingToolbar from "../../components/DrawingNotes/DrawingToolbar";
import DrawingCanvas from "../../components/DrawingNotes/DrawingCanvas";
import DrawingGallery from "../../components/DrawingNotes/DrawingGallery";
import AuthAlert from "../../components/Auth/AuthAlert";
import "../../styles/Auth.css";
import "../../styles/DrawingNotes.css";

const INITIAL_HISTORY = {
  past: [],
  present: [],
  future: [],
};

export default function DrawingNotes() {
  const [tool, setTool] = useState("pen");
  const [color, setColor] = useState("#0f172a");
  const [brushSize, setBrushSize] = useState(4);

  const [title, setTitle] = useState("");
  const [activeDrawingId, setActiveDrawingId] = useState(null);
  const [history, setHistory] = useState(INITIAL_HISTORY);

  const [drawings, setDrawings] = useState([]);
  const [isLoadingGallery, setIsLoadingGallery] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const [drawingToDelete, setDrawingToDelete] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  const [alert, setAlert] = useState(null);

  const loadDrawings = useCallback(async ({ silent = false } = {}) => {
    if (silent) {
      setIsRefreshing(true);
    } else {
      setIsLoadingGallery(true);
    }

    try {
      const data = await getDrawings();
      setDrawings(data);
    } catch (err) {
      setAlert({
        type: "error",
        message: err.message || "Failed to load saved drawings.",
      });
    } finally {
      setIsLoadingGallery(false);
      setIsRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadDrawings();
  }, [loadDrawings]);

  const handleStrokeComplete = useCallback((stroke) => {
    setHistory((prev) => ({
      past: [...prev.past, prev.present],
      present: [...prev.present, stroke],
      future: [],
    }));
  }, []);

  const handleUndo = useCallback(() => {
    setHistory((prev) => {
      if (prev.past.length === 0) return prev;
      const previous = prev.past[prev.past.length - 1];
      const nextPast = prev.past.slice(0, -1);
      return {
        past: nextPast,
        present: previous,
        future: [prev.present, ...prev.future],
      };
    });
  }, []);

  const handleRedo = useCallback(() => {
    setHistory((prev) => {
      if (prev.future.length === 0) return prev;
      const next = prev.future[0];
      const nextFuture = prev.future.slice(1);
      return {
        past: [...prev.past, prev.present],
        present: next,
        future: nextFuture,
      };
    });
  }, []);

  const handleClear = useCallback(() => {
    setHistory((prev) => {
      if (prev.present.length === 0) return prev;
      return {
        past: [...prev.past, prev.present],
        present: [],
        future: [],
      };
    });
  }, []);

  // Keyboard shortcuts for Undo / Redo outside text inputs
  useEffect(() => {
    const handleKeyDown = (event) => {
      const tag = document.activeElement?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA") return;

      const isMod = event.ctrlKey || event.metaKey;
      if (!isMod) return;

      if (event.key.toLowerCase() === "z" && !event.shiftKey) {
        event.preventDefault();
        handleUndo();
      } else if (
        event.key.toLowerCase() === "y" ||
        (event.key.toLowerCase() === "z" && event.shiftKey)
      ) {
        event.preventDefault();
        handleRedo();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleUndo, handleRedo]);

  const handleStartNewDrawing = () => {
    setActiveDrawingId(null);
    setTitle("");
    setHistory(INITIAL_HISTORY);
    setAlert(null);
  };

  const handleSelectDrawing = (drawing) => {
    const loadedStrokes = Array.isArray(drawing.strokes) ? drawing.strokes : [];
    setActiveDrawingId(drawing.id);
    setTitle(drawing.title || "");
    setHistory({
      past: [],
      present: loadedStrokes,
      future: [],
    });
    setAlert({
      type: "info",
      message: `Loaded "${drawing.title}" for editing.`,
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSaveDrawing = async () => {
    const trimmedTitle = title.trim();
    if (!trimmedTitle) {
      setAlert({
        type: "error",
        message: "Please enter a title before saving your drawing.",
      });
      return;
    }

    setIsSaving(true);
    setAlert(null);

    try {
      if (activeDrawingId) {
        const updated = await updateDrawing(activeDrawingId, {
          title: trimmedTitle,
          strokes: history.present,
        });
        setDrawings((prev) =>
          prev.map((item) => (item.id === updated.id ? updated : item))
        );
        setTitle(updated.title);
        setAlert({
          type: "success",
          message: `Updated "${updated.title}" in PostgreSQL.`,
        });
      } else {
        const created = await createDrawing({
          title: trimmedTitle,
          strokes: history.present,
        });
        setDrawings((prev) => [created, ...prev]);
        setActiveDrawingId(created.id);
        setTitle(created.title);
        setAlert({
          type: "success",
          message: `Saved "${created.title}" to PostgreSQL.`,
        });
      }
    } catch (err) {
      setAlert({
        type: "error",
        message: err.message || "Unable to save drawing.",
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!drawingToDelete) return;
    const target = drawingToDelete;
    setDeletingId(target.id);

    try {
      await deleteDrawing(target.id);
      setDrawings((prev) => prev.filter((item) => item.id !== target.id));
      if (activeDrawingId === target.id) {
        setActiveDrawingId(null);
        setTitle("");
        setHistory(INITIAL_HISTORY);
      }
      setDrawingToDelete(null);
      setAlert({
        type: "success",
        message: `Deleted "${target.title}".`,
      });
    } catch (err) {
      setAlert({
        type: "error",
        message: err.message || "Unable to delete drawing.",
      });
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="drawing-page">
      <div className="drawing-bg" aria-hidden="true">
        <div className="drawing-bg__glow drawing-bg__glow--primary" />
        <div className="drawing-bg__glow drawing-bg__glow--secondary" />
      </div>

      <header className="drawing-topbar">
        <div className="drawing-topbar__left">
          <Link to="/" className="drawing-back-link">
            <ArrowLeft size={16} />
            <span>Back to Notes</span>
          </Link>

          <div className="drawing-brand">
            <div className="drawing-brand__logo" aria-hidden="true">
              <Layers size={18} strokeWidth={2.2} />
            </div>
            <span className="drawing-brand__name">NotesFlow</span>
            <span className="drawing-brand__pill">
              <PenTool size={12} />
              Drawing Notes
            </span>
          </div>
        </div>

        <div className="drawing-topbar__right">
          <button
            type="button"
            className="drawing-ghost-btn"
            onClick={() => loadDrawings({ silent: true })}
            disabled={isRefreshing}
            title="Refresh saved drawings"
          >
            <RefreshCw size={15} className={isRefreshing ? "spin" : ""} />
            <span>Sync</span>
          </button>

          <button
            type="button"
            className="drawing-secondary-btn"
            onClick={handleStartNewDrawing}
          >
            <FilePlus2 size={15} />
            <span>New Canvas</span>
          </button>
        </div>
      </header>

      <main className="drawing-main">
        <section className="drawing-studio">
          <div className="drawing-studio__header">
            <div className="drawing-title-wrap">
              <label htmlFor="drawing-title-input" className="drawing-title-label">
                {activeDrawingId
                  ? `Editing Drawing #${activeDrawingId}`
                  : "New Drawing Title"}
              </label>
              <input
                id="drawing-title-input"
                type="text"
                className="drawing-title-input"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Architecture Diagram, Wireframe, Lecture Sketch..."
                maxLength={120}
              />
            </div>

            <div className="drawing-studio__stats">
              <span>
                {history.present.length}{" "}
                {history.present.length === 1 ? "stroke" : "strokes"}
              </span>
            </div>
          </div>

          {alert && (
            <div className="drawing-alert-wrap">
              <AuthAlert
                type={alert.type}
                message={alert.message}
                onDismiss={() => setAlert(null)}
              />
            </div>
          )}

          <DrawingToolbar
            tool={tool}
            onSelectTool={setTool}
            color={color}
            onSelectColor={setColor}
            brushSize={brushSize}
            onSelectBrushSize={setBrushSize}
            canUndo={history.past.length > 0}
            canRedo={history.future.length > 0}
            canClear={history.present.length > 0}
            onUndo={handleUndo}
            onRedo={handleRedo}
            onClear={handleClear}
            onSave={handleSaveDrawing}
            isSaving={isSaving}
            isEditing={Boolean(activeDrawingId)}
          />

          <DrawingCanvas
            strokes={history.present}
            tool={tool}
            color={color}
            brushSize={brushSize}
            onStrokeComplete={handleStrokeComplete}
          />
        </section>

        <DrawingGallery
          drawings={drawings}
          activeDrawingId={activeDrawingId}
          isLoading={isLoadingGallery}
          deletingId={deletingId}
          onSelectDrawing={handleSelectDrawing}
          onDeleteDrawing={(drawing) => setDrawingToDelete(drawing)}
        />
      </main>

      {drawingToDelete && (
        <div
          className="drawing-modal-overlay"
          onClick={() => !deletingId && setDrawingToDelete(null)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-drawing-heading"
        >
          <div
            className="drawing-modal-card"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="drawing-modal-card__top">
              <div className="drawing-modal-card__icon" aria-hidden="true">
                <AlertTriangle size={20} />
              </div>
              <button
                type="button"
                className="drawing-modal-close"
                onClick={() => setDrawingToDelete(null)}
                disabled={Boolean(deletingId)}
                aria-label="Cancel deletion"
              >
                <X size={17} />
              </button>
            </div>

            <h2 id="delete-drawing-heading" className="drawing-modal-card__title">
              Delete this drawing?
            </h2>
            <p className="drawing-modal-card__desc">
              You are about to permanently delete{" "}
              <strong>“{drawingToDelete.title}”</strong> from PostgreSQL.
            </p>

            <div className="drawing-modal-card__actions">
              <button
                type="button"
                className="drawing-secondary-btn"
                onClick={() => setDrawingToDelete(null)}
                disabled={Boolean(deletingId)}
              >
                Cancel
              </button>
              <button
                type="button"
                className="drawing-danger-btn"
                onClick={handleConfirmDelete}
                disabled={Boolean(deletingId)}
              >
                {deletingId ? (
                  <>
                    <Loader2 size={15} className="spin" />
                    <span>Deleting...</span>
                  </>
                ) : (
                  <>
                    <Trash2 size={15} />
                    <span>Delete Drawing</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
