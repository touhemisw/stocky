-- STOCKY - migration 001: size-based inventory (product_sizes)
-- For an EXISTING database that still has products.stock. Safe to re-run.
-- A fresh database only needs schema.sql.
--
-- Existing stock has no size. Each product's stock is migrated to ONE size row.
-- Default is 'M': change default_size below if you prefer another one
-- (any of 36..47, XS, S, M, L, XL, XXL, XXXL), then fix sizes in the app.
--
-- Everything runs in ONE transaction: any failure (including the verification
-- check) rolls back and products.stock is left untouched.

BEGIN;

CREATE TABLE IF NOT EXISTS product_sizes (
  id BIGSERIAL PRIMARY KEY,
  product_id BIGINT NOT NULL,
  user_id BIGINT NOT NULL,
  size VARCHAR(5) NOT NULL CHECK (
    size IN (
      '36','37','38','39','40','41','42',
      '43','44','45','46','47',
      'XS','S','M','L','XL','XXL','XXXL'
    )
  ),
  stock INTEGER NOT NULL DEFAULT 0 CHECK (stock >= 0),
  UNIQUE (product_id, size),
  FOREIGN KEY (product_id, user_id) REFERENCES products(id, user_id) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS idx_product_sizes_user_product ON product_sizes(user_id, product_id);

-- Sales keep the sold size and the SKU permanently (history stays readable even if the product is edited).
ALTER TABLE sales ADD COLUMN IF NOT EXISTS size VARCHAR(5);
ALTER TABLE sales ADD COLUMN IF NOT EXISTS product_sku VARCHAR(100);
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'sales_size_check') THEN
    ALTER TABLE sales ADD CONSTRAINT sales_size_check CHECK (size IS NULL OR size IN (
      '36','37','38','39','40','41','42','43','44','45','46','47',
      'XS','S','M','L','XL','XXL','XXXL'));
  END IF;
END $$;
UPDATE sales s SET product_sku = p.sku
FROM products p WHERE p.id = s.product_id AND p.user_id = s.user_id AND s.product_sku IS NULL;
ALTER TABLE sales ALTER COLUMN product_sku SET NOT NULL;
-- Old sales were recorded before sizes existed: their size stays NULL (shown as "-" in the app).

DO $$
DECLARE
  default_size CONSTANT TEXT := 'M';   -- <== size that receives the existing stock
  before_total BIGINT;
  after_total BIGINT;
BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.columns
             WHERE table_name = 'products' AND column_name = 'stock') THEN

    SELECT COALESCE(SUM(stock), 0) INTO before_total FROM products;

    -- 1. Copy existing quantities (products with 0 stock get no row; they are simply out of stock).
    INSERT INTO product_sizes (product_id, user_id, size, stock)
    SELECT id, user_id, default_size, stock FROM products WHERE stock > 0
    ON CONFLICT (product_id, size) DO NOTHING;

    -- 2. Verify before dropping anything.
    SELECT COALESCE(SUM(stock), 0) INTO after_total FROM product_sizes;
    IF after_total <> before_total THEN
      RAISE EXCEPTION 'Stock verification failed: products.stock = %, product_sizes = %. Nothing was changed.',
        before_total, after_total;
    END IF;

    -- 3. Only now remove the old column.
    ALTER TABLE products DROP COLUMN stock;
    RAISE NOTICE 'Migrated % units into product_sizes (size %). products.stock dropped.', after_total, default_size;
  ELSE
    RAISE NOTICE 'products.stock not found: already migrated, nothing to copy.';
  END IF;
END $$;

COMMIT;
