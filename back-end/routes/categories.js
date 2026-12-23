const express = require("express");
const router = express.Router();
const db = require("../config/database");

router.get("/", async (req, res) => {
  try {
    const result = await db.query(
      "SELECT id, name FROM categories WHERE user_id = $1 ORDER BY id",
      [req.user.id]
    );
    res.json(result.rows);
  } catch (error) {
    console.error("Fetch categories:", error.message);
    res.status(500).json({ message: "Error fetching categories" });
  }
});

router.post("/", async (req, res) => {
  try {
    const name = String(req.body.name || "").trim();
    if (!name) return res.status(400).json({ message: "Category name is required" });
    const result = await db.query(
      "INSERT INTO categories (user_id, name) VALUES ($1, $2) RETURNING id, name",
      [req.user.id, name]
    );
    res.status(201).json(result.rows[0]);
  } catch (error) {
    if (error.code === "23505") return res.status(409).json({ message: "Category already exists" });
    console.error("Add category:", error.message);
    res.status(500).json({ message: "Error adding category" });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    const result = await db.query(
      "DELETE FROM categories WHERE id = $1 AND user_id = $2 RETURNING id",
      [req.params.id, req.user.id]
    );
    if (!result.rows.length) return res.status(404).json({ message: "Category not found" });
    res.json({ message: "Category deleted successfully" });
  } catch (error) {
    if (error.code === "23503") return res.status(409).json({ message: "Cannot delete a category linked to products." });
    console.error("Delete category:", error.message);
    res.status(500).json({ message: "Error deleting category" });
  }
});

module.exports = router;
