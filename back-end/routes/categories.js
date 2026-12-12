const express = require("express");
const router = express.Router();
const db = require("../config/database");

// GET: Get all categories
router.get("/", async (req, res) => {
  try {
    const result = await db.query(
      "SELECT * FROM categories ORDER BY id"
    );

    res.json(result.rows);
  } catch (error) {
    console.error(error.message);
    res.status(500).json({ message: "Error fetching categories" });
  }
});

// POST: Add category
router.post("/", async (req, res) => {
  try {
    const { name } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({ message: "Category name is required" });
    }

    const result = await db.query(
      "INSERT INTO categories (name) VALUES ($1) RETURNING *",
      [name.trim()]
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    if (error.code === "23505") {
      return res.status(409).json({ message: "Category already exists" });
    }

    console.error(error.message);
    res.status(500).json({ message: "Error adding category" });
  }
});

// DELETE: Delete category
router.delete("/:id", async (req, res) => {
  try {
    const result = await db.query(
      "DELETE FROM categories WHERE id = $1 RETURNING *",
      [req.params.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Category not found" });
    }

    res.json({ message: "Category deleted successfully" });
  } catch (error) {
    console.error(error.message);

    if (error.code === "23503") {
      return res.status(409).json({
        message: "Cannot delete a category linked to products."
      });
    }

    res.status(500).json({ message: "Error deleting category" });
  }
});

module.exports = router;