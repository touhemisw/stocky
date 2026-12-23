const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const db = require("../config/database");
const { requireAuth, cookieOptions } = require("../middleware/requireAuth");

const router = express.Router();
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function createToken(user) {
  return jwt.sign(
    { name: user.name, email: user.email },
    process.env.JWT_SECRET,
    { subject: String(user.id), expiresIn: "7d" }
  );
}

function publicUser(user) {
  return { id: user.id, name: user.name, email: user.email };
}

router.post("/register", async (req, res) => {
  try {
    const name = String(req.body.name || "").trim();
    const email = String(req.body.email || "").trim().toLowerCase();
    const password = String(req.body.password || "");

    if (name.length < 2 || name.length > 120) {
      return res.status(400).json({ message: "Name must contain between 2 and 120 characters." });
    }
    if (!emailPattern.test(email) || email.length > 255) {
      return res.status(400).json({ message: "Please enter a valid email address." });
    }
    if (password.length < 8 || password.length > 72) {
      return res.status(400).json({ message: "Password must contain at least 8 characters." });
    }

    const passwordHash = await bcrypt.hash(password, 12);
    const result = await db.query(
      `INSERT INTO users (name, email, password_hash)
       VALUES ($1, $2, $3)
       RETURNING id, name, email`,
      [name, email, passwordHash]
    );

    const user = result.rows[0];
    res.cookie("stocky_token", createToken(user), cookieOptions());
    return res.status(201).json({ user: publicUser(user) });
  } catch (error) {
    if (error.code === "23505") {
      return res.status(409).json({ message: "An account with this email already exists." });
    }
    console.error("Registration error:", error.message);
    return res.status(500).json({ message: "Unable to create your account right now." });
  }
});

router.post("/login", async (req, res) => {
  try {
    const email = String(req.body.email || "").trim().toLowerCase();
    const password = String(req.body.password || "");
    if (!email || !password) {
      return res.status(400).json({ message: "Email and password are required." });
    }

    const result = await db.query(
      "SELECT id, name, email, password_hash FROM users WHERE email = $1",
      [email]
    );
    const user = result.rows[0];
    const validPassword = user && await bcrypt.compare(password, user.password_hash);
    if (!validPassword) {
      return res.status(401).json({ message: "Incorrect email or password." });
    }

    res.cookie("stocky_token", createToken(user), cookieOptions());
    return res.json({ user: publicUser(user) });
  } catch (error) {
    console.error("Login error:", error.message);
    return res.status(500).json({ message: "Unable to sign in right now." });
  }
});

router.get("/me", requireAuth, async (req, res) => {
  try {
    const result = await db.query(
      "SELECT id, name, email FROM users WHERE id = $1",
      [req.user.id]
    );
    if (!result.rows[0]) {
      res.clearCookie("stocky_token", cookieOptions());
      return res.status(401).json({ message: "Account not found." });
    }
    return res.json({ user: publicUser(result.rows[0]) });
  } catch (error) {
    console.error("Session error:", error.message);
    return res.status(500).json({ message: "Unable to verify your session." });
  }
});

router.post("/logout", (_req, res) => {
  res.clearCookie("stocky_token", { ...cookieOptions(), maxAge: undefined });
  res.json({ message: "Signed out successfully." });
});

module.exports = router;
