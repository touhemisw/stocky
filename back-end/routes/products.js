
const express = require("express");
const router = express.Router();
const db = require("../config/database");

// GET: Get all products
router.get("/", async (req, res) => {
  try {
    const result = await db.query(`
      SELECT
        p.*,
        c.name AS category_name,
        s.name AS supplier_name
      FROM products p
      LEFT JOIN categories c ON p.category_id = c.id
      LEFT JOIN suppliers s ON p.supplier_id = s.id
      ORDER BY p.id
    `);

    res.json(result.rows);
  } catch (error) {
    console.error(error.message);
    res.status(500).json({ message: "Error fetching products" });
  }
});

// POST: Add product
router.post("/", async (req, res) => {
  try {
    const { name, sku, category, stock, price } = req.body;

    if (!name || !sku || !category || stock === undefined || price === undefined) {
      return res.status(400).json({ message: "Missing product information" });
    }

    const result = await db.query(
      `
      WITH selected_category AS (
        INSERT INTO categories (name)
        VALUES ($3)
        ON CONFLICT (name)
        DO UPDATE SET name = EXCLUDED.name
        RETURNING id
      ),
      new_product AS (
        INSERT INTO products
          (name, sku, category_id, supplier_id, stock, price)
        SELECT $1, $2, id, NULL, $4, $5
        FROM selected_category
        RETURNING *
      )
      SELECT p.*, c.name AS category_name
      FROM new_product p
      LEFT JOIN categories c ON p.category_id = c.id
      `,
      [name, sku, category, Number(stock), Number(price)]
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error(error.message);

    if (error.code === "23505") {
      return res.status(409).json({ message: "SKU already exists" });
    }

    res.status(500).json({ message: "Error adding product" });
  }
});

// PUT: Update product
router.put("/:id", async (req, res) => {
  try {
    const { name, sku, category, stock, price } = req.body;

    const result = await db.query(
      `
      WITH selected_category AS (
        INSERT INTO categories (name)
        VALUES ($3)
        ON CONFLICT (name)
        DO UPDATE SET name = EXCLUDED.name
        RETURNING id
      ),
      updated_product AS (
        UPDATE products
        SET
          name = $1,
          sku = $2,
          category_id = (SELECT id FROM selected_category),
          stock = $4,
          price = $5
        WHERE id = $6
        RETURNING *
      )
      SELECT p.*, c.name AS category_name
      FROM updated_product p
      LEFT JOIN categories c ON p.category_id = c.id
      `,
      [name, sku, category, Number(stock), Number(price), req.params.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Product not found" });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error(error.message);

    if (error.code === "23505") {
      return res.status(409).json({ message: "SKU already exists" });
    }

    res.status(500).json({ message: "Error updating product" });
  }
});

// DELETE: Delete product
router.delete("/:id", async (req, res) => {
  try {
    const result = await db.query(
      "DELETE FROM products WHERE id = $1 RETURNING *",
      [req.params.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Product not found" });
    }

    res.json({ message: "Product deleted successfully" });
  } catch (error) {
    console.error(error.message);

    if (error.code === "23503") {
      return res.status(409).json({
        message: "Cannot delete a product linked to existing sales."
      });
    }

    res.status(500).json({ message: "Error deleting product" });
  }
});

module.exports = router;
