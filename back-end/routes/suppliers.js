const express = require("express");
const router = express.Router();
const db = require("../config/database");

router.get("/", async (req, res) => {
  try {
    const result = await db.query("SELECT * FROM suppliers WHERE user_id = $1 ORDER BY id", [req.user.id]);
    res.json(result.rows);
  } catch (error) {
    console.error("Fetch suppliers:", error.message);
    res.status(500).json({ message: "Error fetching suppliers" });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const result = await db.query("SELECT * FROM suppliers WHERE id = $1 AND user_id = $2", [req.params.id, req.user.id]);
    if (!result.rows.length) return res.status(404).json({ message: "Supplier not found" });
    res.json(result.rows[0]);
  } catch (error) {
    console.error("Fetch supplier:", error.message);
    res.status(500).json({ message: "Error fetching supplier" });
  }
});

router.post("/", async (req, res) => {
  try {
    const { name, email, phone, address } = req.body;
    const cleanName = String(name || "").trim();
    if (!cleanName) return res.status(400).json({ message: "Supplier name is required" });
    const result = await db.query(
      `INSERT INTO suppliers (user_id, name, email, phone, address)
       VALUES ($1, $2, $3, $4, $5) RETURNING *`,
      [req.user.id, cleanName, email || null, phone || null, address || null]
    );
    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error("Add supplier:", error.message);
    res.status(500).json({ message: "Error adding supplier" });
  }
});

router.put("/:id", async (req, res) => {
  try {
    const { name, email, phone, address } = req.body;
    const cleanName = String(name || "").trim();
    if (!cleanName) return res.status(400).json({ message: "Supplier name is required" });
    const result = await db.query(
      `UPDATE suppliers SET name = $1, email = $2, phone = $3, address = $4
       WHERE id = $5 AND user_id = $6 RETURNING *`,
      [cleanName, email || null, phone || null, address || null, req.params.id, req.user.id]
    );
    if (!result.rows.length) return res.status(404).json({ message: "Supplier not found" });
    res.json(result.rows[0]);
  } catch (error) {
    console.error("Update supplier:", error.message);
    res.status(500).json({ message: "Error updating supplier" });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    const result = await db.query(
      "DELETE FROM suppliers WHERE id = $1 AND user_id = $2 RETURNING id",
      [req.params.id, req.user.id]
    );
    if (!result.rows.length) return res.status(404).json({ message: "Supplier not found" });
    res.json({ message: "Supplier deleted successfully" });
  } catch (error) {
    if (error.code === "23503") return res.status(409).json({ message: "Cannot delete a supplier linked to products." });
    console.error("Delete supplier:", error.message);
    res.status(500).json({ message: "Error deleting supplier" });
  }
});

module.exports = router;
