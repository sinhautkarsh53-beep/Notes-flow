
const express = require("express");
const rout = express.Router();
const bcrypt = require("bcrypt");
const pool = require("./db");
const jwt = require("jsonwebtoken");

// REGISTER
rout.post("/register", async (req, res) => {
    try {
        const { email, password } = req.body;

        const normalizedEmail = email?.trim().toLowerCase();

        // Email validation
        if (!normalizedEmail) {
            return res.status(400).json({
                message: "Email is required"
            });
        }

        // Password validation
        if (!password) {
            return res.status(400).json({
                message: "Password is required"
            });
        }

        if (typeof password !== "string" || password.length < 8) {
            return res.status(400).json({
                message: "Password must be at least 8 characters"
            });
        }

        if (!process.env.JWT_SECRET) {
            throw new Error("JWT_SECRET is missing");
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 12);

        // Insert user into database
        const result = await pool.query(
            "INSERT INTO users(email, password_hash) VALUES($1, $2) RETURNING id, email",
            [normalizedEmail, hashedPassword]
        );

        const user = result.rows[0];

        // Generate JWT token
        const token = jwt.sign(
            {
                id: user.id,
                email: user.email
            },
            process.env.JWT_SECRET,
            { expiresIn: "1h" }
        );

        return res.status(201).json({
            message: "User registered successfully",
            token,
            user
        });

    } catch (err) {
        if (err.code === "23505") {
            return res.status(409).json({
                message: "Email already registered"
            });
        }

        console.error(err);

        return res.status(500).json({
            message: "Internal Server Error"
        });
    }
});

// AUTH TEST
rout.get("/test", (req, res) => {
    console.log("Auth router reached");
    res.send("Auth router working");
});

// LOGIN
rout.post("/login", async (req, res) => {
    try {
        console.log("1. Login route reached");

        const { email, password } = req.body;

        // Normalize email
        const normalizedEmail = email?.trim().toLowerCase();

        if (!normalizedEmail) {
            return res.status(400).json({
                message: "Email is required"
            });
        }

        if (!password) {
            return res.status(400).json({
                message: "Password is required"
            });
        }

        // Find user
        const result = await pool.query(
            "SELECT id, email, password_hash FROM users WHERE email=$1",
            [normalizedEmail]
        );

        console.log("2. User found:", result.rows.length);

        if (result.rows.length === 0) {
            return res.status(401).json({
                message: "Invalid email or Password"
            });
        }

        // Compare password
        const isMatch = await bcrypt.compare(
            password,
            result.rows[0].password_hash
        );

        console.log("3. Password matched:", isMatch);

        if (!isMatch) {
            return res.status(401).json({
                message: "Invalid Email or Password"
            });
        }

        if (!process.env.JWT_SECRET) {
            throw new Error("JWT_SECRET is missing");
        }

        const user = {
            id: result.rows[0].id,
            email: result.rows[0].email
        };

        console.log("4. JWT secret exists:", !!process.env.JWT_SECRET);

        const token = jwt.sign(
            user,
            process.env.JWT_SECRET,
            { expiresIn: "1h" }
        );

        return res.status(200).json({
            message: "Login Successful",
            token,
            user
        });

    } catch (err) {
        console.error(err);

        return res.status(500).json({
            message: "Internal Server Error"
        });
    }
});

module.exports = rout;
