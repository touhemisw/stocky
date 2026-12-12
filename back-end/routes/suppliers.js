
const express = require("express");
const router = express.Router();
const db = require("../config/database");

// GET ALL SUPPLIERS
router.get("/", async (req, res) => {
  try {
    const result = await db.query(
      "SELECT * FROM suppliers ORDER BY id"
    );

    res.json(result.rows);
  } catch (error) {
    console.error(error.message);
    res.status(500).json({ message: "Error fetching suppliers" });
  }
});

// GET SUPPLIER BY ID
router.get("/:id", async (req, res) => {
  try {
    const result = await db.query(
      "SELECT * FROM suppliers WHERE id = $1",
      [req.params.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Supplier not found" });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error(error.message);
    res.status(500).json({ message: "Error fetching supplier" });
  }
});

// ADD SUPPLIER
router.post("/", async (req, res) => {
  try {
    const { name, email, phone, address } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({
        message: "Supplier name is required"
      });
    }

    const result = await db.query(
      `INSERT INTO suppliers (name, email, phone, address)
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
      [
        name.trim(),
        email || null,
        phone || null,
        address || null
      ]
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error(error.message);
    res.status(500).json({ message: "Error adding supplier" });
  }
});

// UPDATE SUPPLIER
router.put("/:id", async (req, res) => {
  try {
    const { name, email, phone, address } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({
        message: "Supplier name is required"
      });
    }

    const result = await db.query(
      `UPDATE suppliers
       SET name = $1, email = $2, phone = $3, address = $4
       WHERE id = $5
       RETURNING *`,
      [
        name.trim(),
        email || null,
        phone || null,
        address || null,
        req.params.id
      ]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Supplier not found" });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error(error.message);
    res.status(500).json({ message: "Error updating supplier" });
  }
});

// DELETE SUPPLIER
router.delete("/:id", async (req, res) => {
  try {
    const result = await db.query(
      "DELETE FROM suppliers WHERE id = $1 RETURNING *",
      [req.params.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Supplier not found" });
    }

    res.json({ message: "Supplier deleted successfully" });
  } catch (error) {
    console.error(error.message);

    res.status(500).json({
      message: "Error deleting supplier"
    });
  }
});

module.exports = router;
