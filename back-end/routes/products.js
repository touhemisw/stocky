const express = require("express");
const router = express.Router();
const service = require("../services/productService");

function handleError(res, error, label, fallback) {
  if (error.status) return res.status(error.status).json({ message: error.message });
  if (error.code === "23505") return res.status(409).json({ message: "SKU already exists" });
  if (error.code === "23503") return res.status(409).json({ message: "Cannot delete a product linked to existing sales." });
  console.error(`${label}:`, error.message);
  return res.status(500).json({ message: fallback });
}

const parseId = (value) => {
  const id = Number(value);
  return Number.isSafeInteger(id) && id > 0 ? id : null;
};

router.get("/", async (req, res) => {
  try {
    res.json(await service.listProducts(req.user.id));
  } catch (error) {
    handleError(res, error, "Fetch products", "Error fetching products");
  }
});

router.get("/:id", async (req, res) => {
  try {
    const id = parseId(req.params.id);
    const product = id && await service.getProduct(req.user.id, id);
    if (!product) return res.status(404).json({ message: "Product not found" });
    res.json(product);
  } catch (error) {
    handleError(res, error, "Fetch product", "Error fetching product");
  }
});

router.post("/", async (req, res) => {
  try {
    res.status(201).json(await service.createProduct(req.user.id, req.body));
  } catch (error) {
    handleError(res, error, "Add product", "Error adding product");
  }
});

router.put("/:id", async (req, res) => {
  try {
    const id = parseId(req.params.id);
    if (!id) return res.status(404).json({ message: "Product not found" });
    res.json(await service.updateProduct(req.user.id, id, req.body));
  } catch (error) {
    handleError(res, error, "Update product", "Error updating product");
  }
});

router.delete("/:id", async (req, res) => {
  try {
    const id = parseId(req.params.id);
    if (!id) return res.status(404).json({ message: "Product not found" });
    await service.deleteProduct(req.user.id, id);
    res.json({ message: "Product deleted successfully" });
  } catch (error) {
    handleError(res, error, "Delete product", "Error deleting product");
  }
});

module.exports = router;
