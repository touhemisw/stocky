const express = require("express");
const router = express.Router();
const service = require("../services/salesService");

router.get("/", async (req, res) => {
  try {
    res.json(await service.listSales(req.user.id));
  } catch (error) {
    console.error("Fetch sales:", error.message);
    res.status(500).json({ message: "Error fetching sales" });
  }
});

// Body: { productId, size, quantity } or { items: [{ productId, size, quantity }, ...] }
// Response: { sales: [...], inventory: [{ product_id, sizes, total_stock }] }
router.post("/", async (req, res) => {
  try {
    res.status(201).json(await service.recordSale(req.user.id, req.body));
  } catch (error) {
    if (error.status) return res.status(error.status).json({ message: error.message });
    console.error("Record sale:", error.message);
    res.status(500).json({ message: "Error recording sale" });
  }
});

router.delete("/:id", (_req, res) => {
  res.status(409).json({ message: "Sales cannot be deleted without a stock reversal." });
});

module.exports = router;
