
require("dotenv").config();

const express = require("express");
const cors = require("cors");

const { summarizeNote } = require("./services/geminiService");
const authroutes = require("./auth");
const authmiddleware = require("./authmiddleware");
const drawingsRoutes = require("./drawings");
const pool = require("./db");

console.log("Gemini key loaded:", Boolean(process.env.GEMINI_API_KEY));

const app = express();
const PORT = process.env.PORT || 3000;

// CORS configuration
app.use(cors({
    origin: [
        "http://localhost:5173",
        "https://notes-flow-two.vercel.app"
    ]
}));

app.use(express.json({ limit: "2mb" }));

// Routes
app.use("/auth", authroutes);
app.use("/drawings", authmiddleware, drawingsRoutes);

// Summarize note
app.post("/notes/:id/summarize", authmiddleware, async (req, res) => {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({ message: "Invalid note ID" });
    }

    try {
        const result = await pool.query(
            "SELECT * FROM notes WHERE id=$1 AND user_id=$2",
            [id, req.user.id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ message: "Note Not found" });
        }

        const note = result.rows[0];
        const summary = await summarizeNote(note.content);

        return res.status(200).json({
            noteID: note.id,
            title: note.title,
            summary: summary
        });

    } catch (err) {
        console.log(err);
        return res.status(500).json({ message: "Failed to summarize note" });
    }
});

// Get all notes
app.get("/notes", authmiddleware, async (req, res) => {
    try {
        const result = await pool.query(
            "SELECT * FROM notes WHERE user_id=$1",
            [req.user.id]
        );
        res.json(result.rows);
    } catch (err) {
        console.log(err);
        res.status(500).json({ message: "Internal Server Error" });
    }
});

// Get one note
app.get("/notes/:id", authmiddleware, async (req, res) => {
    const id = req.params.id;

    try {
        const result = await pool.query(
            "SELECT * FROM notes WHERE user_id=$1 AND id=$2",
            [req.user.id, id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ message: "Note not found" });
        }

        return res.json(result.rows[0]);

    } catch (err) {
        console.log(err);
        return res.status(500).json({ message: "Internal Server error" });
    }
});

// Create note
app.post("/notes", authmiddleware, async (req, res) => {
    if (typeof req.body.title !== "string" || !req.body.title.trim()) {
        return res.status(400).json({ message: "Valid title required" });
    }

    if (typeof req.body.content !== "string" || !req.body.content.trim()) {
        return res.status(400).json({ message: "Valid content required" });
    }

    try {
        const result = await pool.query(
            "INSERT INTO notes(title, content, user_id) VALUES ($1, $2, $3) RETURNING *",
            [req.body.title.trim(), req.body.content.trim(), req.user.id]
        );

        return res.status(201).json(result.rows[0]);

    } catch (err) {
        console.log(err);
        return res.status(500).json({ message: "Internal Server Error" });
    }
});

// Delete note
app.delete("/notes/:id", authmiddleware, async (req, res) => {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({ message: "Invalid ID" });
    }

    try {
        const result = await pool.query(
            "DELETE FROM notes WHERE id=$1 AND user_id=$2 RETURNING *",
            [id, req.user.id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ message: "Note not found" });
        }

        return res.status(200).json({ message: "Note deleted successfully" });

    } catch (err) {
        console.log(err);
        return res.status(500).json({ message: "Internal Server Error" });
    }
});

// Update note
app.put("/notes/:id", authmiddleware, async (req, res) => {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({ message: "Invalid ID" });
    }

    if (typeof req.body.title !== "string" || !req.body.title.trim()) {
        return res.status(400).json({ message: "Valid title required" });
    }

    if (typeof req.body.content !== "string" || !req.body.content.trim()) {
        return res.status(400).json({ message: "Valid content required" });
    }

    try {
        const result = await pool.query(
            "UPDATE notes SET title=$1, content=$2 WHERE id=$3 AND user_id=$4 RETURNING *",
            [req.body.title.trim(), req.body.content.trim(), id, req.user.id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ message: "Note not found" });
        }

        return res.status(200).json({
            message: "Note updated successfully",
            note: result.rows[0]
        });

    } catch (err) {
        console.log(err);
        return res.status(500).json({ message: "Internal Server Error" });
    }
});

// Database connection check
pool.query("SELECT NOW()")
    .then(result => {
        console.log("Database connected:", result.rows[0]);
    })
    .catch(err => {
        console.log("Database connection failed:", err.message);
    });

// Start server
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
