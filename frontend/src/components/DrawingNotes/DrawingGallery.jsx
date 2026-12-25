import { useEffect, useRef } from "react";
import { Pencil, Trash2, Calendar, Layers, Loader2 } from "lucide-react";
import { renderStrokesToCanvas } from "./canvasUtils";

function DrawingThumbnail({ strokes }) {
  const thumbRef = useRef(null);

  useEffect(() => {
    renderStrokesToCanvas(thumbRef.current, strokes, 320, 180);
  }, [strokes]);

  return (
    <canvas
      ref={thumbRef}
      className="drawing-card__canvas"
      aria-hidden="true"
    />
  );
}

function formatDate(rawDate) {
  if (!rawDate) return "";
  const parsed = new Date(rawDate);
  if (Number.isNaN(parsed.getTime())) return "";
  return parsed.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export default function DrawingGallery({
  drawings,
  activeDrawingId,
  isLoading,
  deletingId,
  onSelectDrawing,
  onDeleteDrawing,
}) {
  if (isLoading) {
    return (
      <section className="drawing-gallery" aria-label="Saved drawings">
        <div className="drawing-gallery__header">
          <h2 className="drawing-gallery__title">Saved Drawings</h2>
        </div>
        <div className="drawing-gallery__grid">
          {[1, 2, 3].map((idx) => (
            <div key={idx} className="drawing-card drawing-card--skeleton">
              <div className="drawing-card__thumb-skeleton" />
              <div className="drawing-card__line-skeleton" />
            </div>
          ))}
        </div>
      </section>
    );
  }

  return (
    <section className="drawing-gallery" aria-label="Saved drawings">
      <div className="drawing-gallery__header">
        <div>
          <h2 className="drawing-gallery__title">Saved Drawings</h2>
          <p className="drawing-gallery__subtitle">
            Click any drawing to open, edit, and save updates to PostgreSQL.
          </p>
        </div>
        <span className="drawing-gallery__count">
          {drawings.length} {drawings.length === 1 ? "drawing" : "drawings"}
        </span>
      </div>

      {drawings.length === 0 ? (
        <div className="drawing-gallery__empty">
          <Layers size={26} />
          <h3>No saved drawings yet</h3>
          <p>
            Sketch on the canvas above, give your drawing a title, and click{" "}
            <strong>Save Drawing</strong> to store it in PostgreSQL.
          </p>
        </div>
      ) : (
        <div className="drawing-gallery__grid">
          {drawings.map((drawing) => {
            const isActive = drawing.id === activeDrawingId;
            const isDeleting = deletingId === drawing.id;
            const dateLabel = formatDate(
              drawing.updated_at || drawing.created_at
            );
            const strokeCount = Array.isArray(drawing.strokes)
              ? drawing.strokes.length
              : 0;

            return (
              <article
                key={drawing.id}
                className={`drawing-card ${
                  isActive ? "drawing-card--active" : ""
                }`}
              >
                <button
                  type="button"
                  className="drawing-card__thumb-btn"
                  onClick={() => onSelectDrawing(drawing)}
                  title={`Open "${drawing.title}"`}
                >
                  <DrawingThumbnail strokes={drawing.strokes} />
                  {isActive && (
                    <span className="drawing-card__active-pill">Editing</span>
                  )}
                </button>

                <div className="drawing-card__body">
                  <div className="drawing-card__meta">
                    <h3 className="drawing-card__title">{drawing.title}</h3>
                    <div className="drawing-card__details">
                      <span>
                        {strokeCount} {strokeCount === 1 ? "stroke" : "strokes"}
                      </span>
                      {dateLabel && (
                        <span className="drawing-card__date">
                          <Calendar size={12} />
                          {dateLabel}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="drawing-card__actions">
                    <button
                      type="button"
                      className="drawing-card__btn drawing-card__btn--open"
                      onClick={() => onSelectDrawing(drawing)}
                    >
                      <Pencil size={14} />
                      <span>Open</span>
                    </button>

                    <button
                      type="button"
                      className="drawing-card__btn drawing-card__btn--delete"
                      onClick={() => onDeleteDrawing(drawing)}
                      disabled={isDeleting}
                      aria-label={`Delete ${drawing.title}`}
                    >
                      {isDeleting ? (
                        <Loader2 size={14} className="spin" />
                      ) : (
                        <Trash2 size={14} />
                      )}
                      <span>Delete</span>
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
