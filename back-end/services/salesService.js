const db = require("../config/database");
const { HttpError, validateSize, validateQuantity } = require("../utils/sizes");
const { getProductsByIds, withTransaction } = require("./productService");

const MAX_ITEMS = 50;

function parseItems(body) {
  // Accepts { items: [{ productId, size, quantity }] } or a single { productId, size, quantity }.
  const raw = Array.isArray(body.items) ? body.items : [body];
  if (!raw.length || raw.length > MAX_ITEMS) throw new HttpError(400, `A sale needs between 1 and ${MAX_ITEMS} items.`);
  return raw.map((item) => {
    const productId = Number(item?.productId);
    if (!Number.isSafeInteger(productId) || productId <= 0) throw new HttpError(400, "Invalid product.");
    return {
      productId,
      size: validateSize(item?.size),
      quantity: validateQuantity(item?.quantity, { min: 1, label: "Quantity" })
    };
  });
}

async function listSales(userId) {
  const { rows } = await db.query("SELECT * FROM sales WHERE user_id = $1 ORDER BY sale_date DESC, id DESC", [userId]);
  return rows;
}

// All items succeed or the whole sale is rolled back.
function recordSale(userId, body) {
  const items = parseItems(body);
  // Deterministic lock order avoids deadlocks between concurrent multi-item sales.
  const ordered = [...items].sort((a, b) => a.productId - b.productId || a.size.localeCompare(b.size));

  return withTransaction(async (client) => {
    const sales = [];
    for (const item of ordered) {
      const product = (await client.query(
        "SELECT id, name, sku, price FROM products WHERE id = $1 AND user_id = $2 FOR SHARE",
        [item.productId, userId]
      )).rows[0];
      if (!product) throw new HttpError(404, "Product not found");

      const row = (await client.query(
        "SELECT stock FROM product_sizes WHERE product_id = $1 AND user_id = $2 AND size = $3 FOR UPDATE",
        [item.productId, userId, item.size]
      )).rows[0];
      if (!row) throw new HttpError(400, `Size ${item.size} is not available for ${product.name}.`);
      if (row.stock < item.quantity) {
        throw new HttpError(409, `Not enough stock for ${product.name} (size ${item.size}): ${row.stock} available.`);
      }

      await client.query(
        "UPDATE product_sizes SET stock = stock - $4 WHERE product_id = $1 AND user_id = $2 AND size = $3",
        [item.productId, userId, item.size, item.quantity]
      );
      const sale = (await client.query(
        `INSERT INTO sales (user_id, product_id, product_name, product_sku, size, quantity, unit_price, total)
         VALUES ($1, $2, $3, $4, $5, $6, $7::numeric, $7::numeric * $6::int) RETURNING *`,
        [userId, product.id, product.name, product.sku, item.size, item.quantity, product.price]
      )).rows[0];
      sales.push(sale);
    }

    const inventory = await getProductsByIds(userId, [...new Set(items.map((i) => i.productId))], client);
    return {
      sales,
      inventory: inventory.map((p) => ({ product_id: p.id, sizes: p.sizes, total_stock: p.total_stock }))
    };
  });
}

module.exports = { listSales, recordSale };
