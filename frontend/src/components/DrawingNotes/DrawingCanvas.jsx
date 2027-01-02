import { useEffect, useRef, useCallback } from "react";
import {
  CANVAS_WIDTH,
  CANVAS_HEIGHT,
  drawSmoothStroke,
  renderStrokesToCanvas,
} from "./canvasUtils";

export default function DrawingCanvas({
  strokes,
  tool,
  color,
  brushSize,
  onStrokeComplete,
}) {
  const canvasRef = useRef(null);
  const activeStrokeRef = useRef(null);
  const isDrawingRef = useRef(false);

  const redrawAll = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    renderStrokesToCanvas(canvas, strokes, CANVAS_WIDTH, CANVAS_HEIGHT);
    if (activeStrokeRef.current) {
      const ctx = canvas.getContext("2d");
      if (ctx) {
        drawSmoothStroke(ctx, activeStrokeRef.current);
      }
    }
  }, [strokes]);

  useEffect(() => {
    redrawAll();
  }, [redrawAll]);

  const getLogicalPoint = (event) => {
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * CANVAS_WIDTH;
    const y = ((event.clientY - rect.top) / rect.height) * CANVAS_HEIGHT;
    return {
      x: Math.round(x * 10) / 10,
      y: Math.round(y * 10) / 10,
    };
  };

  const handlePointerDown = (event) => {
    if (event.button !== 0 && event.pointerType === "mouse") return;
    event.preventDefault();

    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.setPointerCapture(event.pointerId);

    const startPoint = getLogicalPoint(event);
    isDrawingRef.current = true;
    activeStrokeRef.current = {
      tool,
      color,
      size: brushSize,
      points: [startPoint],
    };

    redrawAll();
  };

  const handlePointerMove = (event) => {
    if (!isDrawingRef.current || !activeStrokeRef.current) return;
    event.preventDefault();

    const nextPoint = getLogicalPoint(event);
    const points = activeStrokeRef.current.points;
    const prev = points[points.length - 1];

    // Skip tiny sub-pixel duplicates to keep JSON stroke data compact
    if (
      prev &&
      Math.hypot(nextPoint.x - prev.x, nextPoint.y - prev.y) < 1.2
    ) {
      return;
    }

    points.push(nextPoint);
    redrawAll();
  };

  const finishStroke = (event) => {
    if (!isDrawingRef.current || !activeStrokeRef.current) return;
    isDrawingRef.current = false;

    const canvas = canvasRef.current;
    if (canvas && canvas.hasPointerCapture?.(event.pointerId)) {
      canvas.releasePointerCapture(event.pointerId);
    }

    const completed = activeStrokeRef.current;
    activeStrokeRef.current = null;
    onStrokeComplete(completed);
  };

  return (
    <div className="drawing-canvas-stage">
      <div className="drawing-canvas-frame">
        <canvas
          ref={canvasRef}
          className={`drawing-canvas ${
            tool === "eraser" ? "drawing-canvas--eraser" : ""
          }`}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={finishStroke}
          onPointerCancel={finishStroke}
          aria-label="Drawing canvas"
        />
      </div>
      <div className="drawing-canvas-hint">
        <span className="mono-meta">
          {tool === "eraser" ? "Eraser" : "Pen"} / {brushSize}px
        </span>
        <span className="drawing-canvas-keys">
          <span>Undo</span>
          <kbd className="kbd">Ctrl</kbd>
          <span aria-hidden="true">+</span>
          <kbd className="kbd">Z</kbd>
          <span className="drawing-canvas-sep" aria-hidden="true">
            /
          </span>
          <span>Redo</span>
          <kbd className="kbd">Ctrl</kbd>
          <span aria-hidden="true">+</span>
          <kbd className="kbd">Y</kbd>
        </span>
      </div>
    </div>
  );
}
