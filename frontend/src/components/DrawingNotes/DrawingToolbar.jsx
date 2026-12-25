import {
  PenTool,
  Eraser,
  Undo2,
  Redo2,
  Trash2,
  Save,
  Loader2,
  Palette,
} from "lucide-react";

const PRESET_COLORS = [
  { label: "Ink Black", value: "#0f172a" },
  { label: "Slate", value: "#475569" },
  { label: "Indigo", value: "#4f46e5" },
  { label: "Blue", value: "#2563eb" },
  { label: "Emerald", value: "#059669" },
  { label: "Amber", value: "#d97706" },
  { label: "Rose", value: "#e11d48" },
  { label: "Violet", value: "#7c3aed" },
];

const BRUSH_SIZES = [2, 4, 8, 14, 22];

export default function DrawingToolbar({
  tool,
  onSelectTool,
  color,
  onSelectColor,
  brushSize,
  onSelectBrushSize,
  canUndo,
  canRedo,
  canClear,
  onUndo,
  onRedo,
  onClear,
  onSave,
  isSaving,
  isEditing,
}) {
  return (
    <div className="drawing-toolbar" role="toolbar" aria-label="Drawing tools">
      {/* Tools */}
      <div className="drawing-toolbar__group">
        <button
          type="button"
          className={`tool-btn ${tool === "pen" ? "tool-btn--active" : ""}`}
          onClick={() => onSelectTool("pen")}
          aria-pressed={tool === "pen"}
          title="Pen tool"
        >
          <PenTool size={16} />
          <span>Pen</span>
        </button>

        <button
          type="button"
          className={`tool-btn ${tool === "eraser" ? "tool-btn--active" : ""}`}
          onClick={() => onSelectTool("eraser")}
          aria-pressed={tool === "eraser"}
          title="Eraser tool"
        >
          <Eraser size={16} />
          <span>Eraser</span>
        </button>
      </div>

      <div className="drawing-toolbar__divider" aria-hidden="true" />

      {/* Color Swatches & Picker */}
      <div className="drawing-toolbar__group drawing-toolbar__colors">
        <span className="drawing-toolbar__label">Color</span>
        <div className="color-swatches">
          {PRESET_COLORS.map((swatch) => {
            const isActive =
              tool === "pen" &&
              color.toLowerCase() === swatch.value.toLowerCase();
            return (
              <button
                key={swatch.value}
                type="button"
                className={`color-swatch ${
                  isActive ? "color-swatch--active" : ""
                }`}
                style={{ backgroundColor: swatch.value }}
                onClick={() => {
                  onSelectColor(swatch.value);
                  onSelectTool("pen");
                }}
                aria-label={`Select ${swatch.label}`}
                title={swatch.label}
              />
            );
          })}

          <label
            className="custom-color-picker"
            title="Custom color picker"
            aria-label="Custom color picker"
          >
            <Palette size={14} />
            <input
              type="color"
              value={color}
              onChange={(e) => {
                onSelectColor(e.target.value);
                onSelectTool("pen");
              }}
            />
          </label>
        </div>
      </div>

      <div className="drawing-toolbar__divider" aria-hidden="true" />

      {/* Brush Thickness */}
      <div className="drawing-toolbar__group drawing-toolbar__sizes">
        <span className="drawing-toolbar__label">Size</span>
        <div className="brush-presets">
          {BRUSH_SIZES.map((size) => (
            <button
              key={size}
              type="button"
              className={`brush-preset-btn ${
                brushSize === size ? "brush-preset-btn--active" : ""
              }`}
              onClick={() => onSelectBrushSize(size)}
              aria-label={`Brush size ${size} pixels`}
              title={`${size}px`}
            >
              <span
                className="brush-preset-btn__dot"
                style={{
                  width: `${Math.min(Math.max(size * 0.75, 4), 16)}px`,
                  height: `${Math.min(Math.max(size * 0.75, 4), 16)}px`,
                }}
              />
            </button>
          ))}
        </div>

        <input
          type="range"
          min={1}
          max={32}
          value={brushSize}
          onChange={(e) => onSelectBrushSize(Number(e.target.value))}
          className="brush-slider"
          aria-label="Brush thickness slider"
        />
        <span className="brush-size-readout">{brushSize}px</span>
      </div>

      <div className="drawing-toolbar__divider" aria-hidden="true" />

      {/* History & Save */}
      <div className="drawing-toolbar__group drawing-toolbar__actions">
        <button
          type="button"
          className="tool-btn tool-btn--icon-only"
          onClick={onUndo}
          disabled={!canUndo}
          title="Undo (Ctrl+Z)"
          aria-label="Undo"
        >
          <Undo2 size={16} />
        </button>

        <button
          type="button"
          className="tool-btn tool-btn--icon-only"
          onClick={onRedo}
          disabled={!canRedo}
          title="Redo (Ctrl+Y)"
          aria-label="Redo"
        >
          <Redo2 size={16} />
        </button>

        <button
          type="button"
          className="tool-btn tool-btn--danger-ghost"
          onClick={onClear}
          disabled={!canClear}
          title="Clear canvas"
        >
          <Trash2 size={15} />
          <span>Clear</span>
        </button>

        <button
          type="button"
          className="drawing-save-btn"
          onClick={onSave}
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
              <span>{isEditing ? "Update Drawing" : "Save Drawing"}</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}
