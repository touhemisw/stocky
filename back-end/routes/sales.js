
const express = require("express");
const router = express.Router();
const db = require("../config/database");

// GET ALL SALES
router.get("/", async (req, res) => {
  try {
    const result = await db.query(
      "SELECT * FROM sales ORDER BY sale_date DESC"
    );

    res.json(result.rows);
  } catch (error) {
    console.error(error.message);
    res.status(500).json({ message: "Error fetching sales" });
  }
});

// ADD SALE
router.post("/", async (req, res) => {
  const { productId, quantity } = req.body;
  const amount = Number(quantity);

  if (!productId || !Number.isInteger(amount) || amount <= 0) {
    return res.status(400).json({
      message: "Invalid product or quantity"
    });
  }

  const client = await db.connect();

  try {
    await client.query("BEGIN");

    // GET PRODUCT AND LOCK ITS ROW
    const productResult = await client.query(
      "SELECT * FROM products WHERE id = $1 FOR UPDATE",
      [productId]
    );

    if (productResult.rows.length === 0) {
      await client.query("ROLLBACK");
      return res.status(404).json({ message: "Product not found" });
    }

    const product = productResult.rows[0];

    if (Number(product.stock) < amount) {
      await client.query("ROLLBACK");
      return res.status(400).json({
        message: "Not enough stock available"
      });
    }

    const unitPrice = Number(product.price);
    const total = unitPrice * amount;

    // UPDATE STOCK
    await client.query(
      "UPDATE products SET stock = stock - $1 WHERE id = $2",
      [amount, productId]
    );

    // INSERT SALE
    const saleResult = await client.query(
      `INSERT INTO sales
       (product_id, product_name, quantity, unit_price, total)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [product.id, product.name, amount, unitPrice, total]
    );

    await client.query("COMMIT");

    res.status(201).json(saleResult.rows[0]);
  } catch (error) {
    await client.query("ROLLBACK");
    console.error(error.message);
    res.status(500).json({ message: "Error recording sale" });
  } finally {
    client.release();
  }
});

// DELETE SALE
router.delete("/:id", async (req, res) => {
  try {
    res.status(409).json({
      message: "Sales cannot be deleted without a stock reversal."
    });
  } catch (error) {
    console.error(error.message);
    res.status(500).json({ message: "Error deleting sale" });
  }
});

module.exports = router;
