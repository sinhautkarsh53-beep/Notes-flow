export const CANVAS_WIDTH = 960;
export const CANVAS_HEIGHT = 540;

export function drawSmoothStroke(ctx, stroke) {
  if (!stroke || !Array.isArray(stroke.points) || stroke.points.length === 0) {
    return;
  }

  const points = stroke.points;
  const lineWidth = Number(stroke.size) || 4;
  const color =
    stroke.tool === "eraser" ? "#ffffff" : stroke.color || "#0f172a";

  ctx.save();
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.lineWidth = lineWidth;
  ctx.strokeStyle = color;
  ctx.fillStyle = color;

  if (points.length === 1) {
    ctx.beginPath();
    ctx.arc(points[0].x, points[0].y, lineWidth / 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    return;
  }

  ctx.beginPath();
  ctx.moveTo(points[0].x, points[0].y);

  for (let i = 1; i < points.length - 1; i += 1) {
    const midX = (points[i].x + points[i + 1].x) / 2;
    const midY = (points[i].y + points[i + 1].y) / 2;
    ctx.quadraticCurveTo(points[i].x, points[i].y, midX, midY);
  }

  const last = points[points.length - 1];
  ctx.lineTo(last.x, last.y);
  ctx.stroke();
  ctx.restore();
}

export function renderStrokesToCanvas(
  canvas,
  strokes,
  targetWidth = CANVAS_WIDTH,
  targetHeight = CANVAS_HEIGHT
) {
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(targetWidth * dpr);
  canvas.height = Math.round(targetHeight * dpr);

  const scaleX = (targetWidth * dpr) / CANVAS_WIDTH;
  const scaleY = (targetHeight * dpr) / CANVAS_HEIGHT;

  ctx.setTransform(scaleX, 0, 0, scaleY, 0, 0);
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

  if (!Array.isArray(strokes)) return;
  for (const stroke of strokes) {
    drawSmoothStroke(ctx, stroke);
  }
}
