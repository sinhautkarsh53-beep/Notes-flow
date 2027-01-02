import { useEffect, useRef } from "react";
import { Pencil, Trash2, Layers, Loader2 } from "lucide-react";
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
          <h2 className="drawing-gallery__title">Saved drawings</h2>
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
          <h2 className="drawing-gallery__title">Saved drawings</h2>
          <p className="drawing-gallery__subtitle">
            Select a sketch to open and continue editing
          </p>
        </div>
        <span className="drawing-gallery__count mono-meta">
          {drawings.length} {drawings.length === 1 ? "drawing" : "drawings"}
        </span>
      </div>

      {drawings.length === 0 ? (
        <div className="drawing-gallery__empty">
          <div className="drawing-gallery__empty-icon" aria-hidden="true">
            <Layers size={20} strokeWidth={1.5} />
          </div>
          <h3>No saved drawings yet</h3>
          <p>
            Sketch on the canvas above, give it a title, and save it to your
            library.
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
                    <span className="drawing-card__active-tag mono-meta">
                      Editing
                    </span>
                  )}
                </button>

                <div className="drawing-card__body">
                  <div className="drawing-card__meta">
                    <h3 className="drawing-card__title">{drawing.title}</h3>
                    <div className="drawing-card__details mono-meta">
                      <span>
                        {strokeCount}{" "}
                        {strokeCount === 1 ? "stroke" : "strokes"}
                      </span>
                      {dateLabel && (
                        <>
                          <span aria-hidden="true">/</span>
                          <span>{dateLabel}</span>
                        </>
                      )}
                    </div>
                  </div>

                  <div className="drawing-card__actions">
                    <button
                      type="button"
                      className="drawing-card__btn"
                      onClick={() => onSelectDrawing(drawing)}
                    >
                      <Pencil size={14} strokeWidth={1.5} />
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
                        <Loader2
                          size={14}
                          strokeWidth={1.5}
                          className="spin"
                        />
                      ) : (
                        <Trash2 size={14} strokeWidth={1.5} />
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
