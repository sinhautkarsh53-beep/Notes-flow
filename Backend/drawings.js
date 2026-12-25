
const express = require("express");
const router = express.Router();
const pool = require("./db");

// Ensure drawings table and user_id column exist
async function ensureDrawingsTable() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS drawings (
      id SERIAL PRIMARY KEY,
      title VARCHAR(255) NOT NULL,
      strokes JSONB NOT NULL DEFAULT '[]'::jsonb,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `);

  await pool.query(`
    ALTER TABLE drawings
    ADD COLUMN IF NOT EXISTS user_id INTEGER
  `);
}

ensureDrawingsTable().catch((err) => {
  console.error("Failed to ensure drawings table:", err);
});

function parseDrawingId(rawId) {
  const num = Number(rawId);
  if (!Number.isInteger(num) || num <= 0) return null;
  return num;
}

function validateDrawingPayload(body) {
  if (!body || typeof body.title !== "string" || !body.title.trim()) {
    return { error: "Drawing title is required and cannot be empty." };
  }

  if (!Array.isArray(body.strokes)) {
    return { error: "Drawing strokes must be a valid array." };
  }

  return {
    title: body.title.trim(),
    strokes: body.strokes,
  };
}

// Get all drawings belonging to logged-in user
router.get("/", async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT id, title, strokes, created_at, updated_at
       FROM drawings
       WHERE user_id = $1
       ORDER BY updated_at DESC, id DESC`,
      [req.user.id]
    );

    return res.json(result.rows);
  } catch (err) {
    console.error("Error fetching drawings:", err);
    return res.status(500).json({ message: "Internal Server Error" });
  }
});

// Get one drawing
router.get("/:id", async (req, res) => {
  const id = parseDrawingId(req.params.id);

  if (!id) {
    return res.status(400).json({ message: "Invalid drawing ID" });
  }

  try {
    const result = await pool.query(
      `SELECT id, title, strokes, created_at, updated_at
       FROM drawings
       WHERE id = $1 AND user_id = $2`,
      [id, req.user.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Drawing not found" });
    }

    return res.json(result.rows[0]);
  } catch (err) {
    console.error("Error fetching drawing:", err);
    return res.status(500).json({ message: "Internal Server Error" });
  }
});

// Create drawing
router.post("/", async (req, res) => {
  const validated = validateDrawingPayload(req.body);

  if (validated.error) {
    return res.status(400).json({ message: validated.error });
  }

  try {
    const result = await pool.query(
      `INSERT INTO drawings (title, strokes, user_id)
       VALUES ($1, $2::jsonb, $3)
       RETURNING id, title, strokes, created_at, updated_at`,
      [validated.title, JSON.stringify(validated.strokes), req.user.id]
    );

    return res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error("Error creating drawing:", err);
    return res.status(500).json({ message: "Internal Server Error" });
  }
});

// Update drawing
router.put("/:id", async (req, res) => {
  const id = parseDrawingId(req.params.id);

  if (!id) {
    return res.status(400).json({ message: "Invalid drawing ID" });
  }

  const validated = validateDrawingPayload(req.body);

  if (validated.error) {
    return res.status(400).json({ message: validated.error });
  }

  try {
    const result = await pool.query(
      `UPDATE drawings
       SET title = $1,
           strokes = $2::jsonb,
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $3 AND user_id = $4
       RETURNING id, title, strokes, created_at, updated_at`,
      [validated.title, JSON.stringify(validated.strokes), id, req.user.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Drawing not found" });
    }

    return res.json(result.rows[0]);
  } catch (err) {
    console.error("Error updating drawing:", err);
    return res.status(500).json({ message: "Internal Server Error" });
  }
});

// Delete drawing
router.delete("/:id", async (req, res) => {
  const id = parseDrawingId(req.params.id);

  if (!id) {
    return res.status(400).json({ message: "Invalid drawing ID" });
  }

  try {
    const result = await pool.query(
      `DELETE FROM drawings
       WHERE id = $1 AND user_id = $2
       RETURNING id`,
      [id, req.user.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Drawing not found" });
    }

    return res.json({ message: "Drawing deleted successfully" });
  } catch (err) {
    console.error("Error deleting drawing:", err);
    return res.status(500).json({ message: "Internal Server Error" });
  }
});

module.exports = router;
