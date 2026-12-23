const db = require("../config/database");
const { HttpError, sortSizes, validateSizesPayload } = require("../utils/sizes");

// Every product is returned with its sizes and a total computed from product_sizes
// (the only source of truth for quantities).
const PRODUCT_SELECT = `
  SELECT p.id, p.user_id, p.name, p.sku, p.category_id, p.supplier_id, p.price, p.created_at,
         c.name AS category_name, s.name AS supplier_name,
         COALESCE(ps.sizes, '[]'::json) AS sizes,
         COALESCE(ps.total_stock, 0)::int AS total_stock
  FROM products p
  LEFT JOIN categories c ON c.id = p.category_id AND c.user_id = p.user_id
  LEFT JOIN suppliers s ON s.id = p.supplier_id AND s.user_id = p.user_id
  LEFT JOIN LATERAL (
    SELECT json_agg(json_build_object('size', size, 'stock', stock)) AS sizes, SUM(stock) AS total_stock
    FROM product_sizes WHERE product_id = p.id AND user_id = p.user_id
  ) ps ON true`;

const shape = (row) => ({ ...row, sizes: sortSizes(row.sizes) });

async function listProducts(userId, executor = db) {
  const { rows } = await executor.query(`${PRODUCT_SELECT} WHERE p.user_id = $1 ORDER BY p.id`, [userId]);
  return rows.map(shape);
}

async function getProductsByIds(userId, ids, executor = db) {
  const { rows } = await executor.query(
    `${PRODUCT_SELECT} WHERE p.user_id = $1 AND p.id = ANY($2::bigint[]) ORDER BY p.id`,
    [userId, ids]
  );
  return rows.map(shape);
}

async function getProduct(userId, id, executor = db) {
  const [product] = await getProductsByIds(userId, [id], executor);
  return product || null;
}

function cleanProductFields(body) {
  const name = String(body.name || "").trim();
  const sku = String(body.sku || "").trim();
  const category = String(body.category || "").trim();
  const price = Number(body.price);
  if (!name || !sku || !category || body.price === "" || body.price == null || !Number.isFinite(price) || price <= 0) {
    throw new HttpError(400, "Please provide valid product information.");
  }
  return { name, sku, category, price, sizes: validateSizesPayload(body.sizes) };
}

async function upsertCategory(client, userId, name) {
  const { rows } = await client.query(
    `INSERT INTO categories (user_id, name) VALUES ($1, $2)
     ON CONFLICT (user_id, name) DO UPDATE SET name = EXCLUDED.name RETURNING id`,
    [userId, name]
  );
  return rows[0].id;
}

async function withTransaction(work) {
  const client = await db.connect();
  try {
    await client.query("BEGIN");
    const result = await work(client);
    await client.query("COMMIT");
    return result;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}

async function insertSizes(client, productId, userId, sizes) {
  await client.query(
    `INSERT INTO product_sizes (product_id, user_id, size, stock)
     SELECT $1, $2, x.size, x.stock FROM unnest($3::text[], $4::int[]) AS x(size, stock)
     ON CONFLICT (product_id, size) DO UPDATE SET stock = EXCLUDED.stock`,
    [productId, userId, sizes.map((s) => s.size), sizes.map((s) => s.stock)]
  );
}

function createProduct(userId, body) {
  const data = cleanProductFields(body);
  return withTransaction(async (client) => {
    const categoryId = await upsertCategory(client, userId, data.category);
    const { rows } = await client.query(
      `INSERT INTO products (user_id, name, sku, category_id, supplier_id, price)
       VALUES ($1, $2, $3, $4, NULL, $5) RETURNING id`,
      [userId, data.name, data.sku, categoryId, data.price]
    );
    await insertSizes(client, rows[0].id, userId, data.sizes);
    return getProduct(userId, rows[0].id, client);
  });
}

function updateProduct(userId, id, body) {
  const data = cleanProductFields(body);
  return withTransaction(async (client) => {
    // Lock the product first (same order as sales: product, then size rows).
    const locked = await client.query("SELECT id FROM products WHERE id = $1 AND user_id = $2 FOR UPDATE", [id, userId]);
    if (!locked.rows.length) throw new HttpError(404, "Product not found");

    const categoryId = await upsertCategory(client, userId, data.category);
    await client.query(
      "UPDATE products SET name = $3, sku = $4, category_id = $5, price = $6 WHERE id = $1 AND user_id = $2",
      [id, userId, data.name, data.sku, categoryId, data.price]
    );
    // Remove sizes that are no longer listed, then insert/update the others.
    await client.query(
      "DELETE FROM product_sizes WHERE product_id = $1 AND user_id = $2 AND size <> ALL($3::text[])",
      [id, userId, data.sizes.map((s) => s.size)]
    );
    await insertSizes(client, id, userId, data.sizes);
    return getProduct(userId, id, client);
  });
}

async function deleteProduct(userId, id) {
  // product_sizes rows are removed by ON DELETE CASCADE; a product with sales is refused (FK RESTRICT -> 23503).
  const { rows } = await db.query("DELETE FROM products WHERE id = $1 AND user_id = $2 RETURNING id", [id, userId]);
  if (!rows.length) throw new HttpError(404, "Product not found");
}

module.exports = { listProducts, getProductsByIds, getProduct, createProduct, updateProduct, deleteProduct, withTransaction };
