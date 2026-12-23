-- Stocky fresh database schema
-- Run this file ONLY on the new PostgreSQL database.

CREATE TABLE IF NOT EXISTS users (
  id BIGSERIAL PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  email VARCHAR(255) NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS categories (
  id BIGSERIAL PRIMARY KEY,
  user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name VARCHAR(120) NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, name),
  UNIQUE (id, user_id)
);

CREATE TABLE IF NOT EXISTS suppliers (
  id BIGSERIAL PRIMARY KEY,
  user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name VARCHAR(160) NOT NULL,
  email VARCHAR(255),
  phone VARCHAR(60),
  address TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (id, user_id)
);

CREATE TABLE IF NOT EXISTS products (
  id BIGSERIAL PRIMARY KEY,
  user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name VARCHAR(180) NOT NULL,
  sku VARCHAR(100) NOT NULL,
  category_id BIGINT,
  supplier_id BIGINT,
  price NUMERIC(12, 2) NOT NULL DEFAULT 0 CHECK (price >= 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, sku),
  UNIQUE (id, user_id),
  FOREIGN KEY (category_id, user_id) REFERENCES categories(id, user_id) ON DELETE RESTRICT,
  FOREIGN KEY (supplier_id, user_id) REFERENCES suppliers(id, user_id) ON DELETE RESTRICT
);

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

CREATE TABLE IF NOT EXISTS sales (
  id BIGSERIAL PRIMARY KEY,
  user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  product_id BIGINT NOT NULL,
  product_name VARCHAR(180) NOT NULL,
  product_sku VARCHAR(100) NOT NULL,
  size VARCHAR(5) CHECK (size IN ('36','37','38','39','40','41','42','43','44','45','46','47','XS','S','M','L','XL','XXL','XXXL')),
  quantity INTEGER NOT NULL CHECK (quantity > 0),
  unit_price NUMERIC(12, 2) NOT NULL CHECK (unit_price >= 0),
  total NUMERIC(12, 2) NOT NULL CHECK (total >= 0),
  sale_date TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  FOREIGN KEY (product_id, user_id) REFERENCES products(id, user_id) ON DELETE RESTRICT
);

CREATE INDEX IF NOT EXISTS idx_categories_user_id ON categories(user_id);
CREATE INDEX IF NOT EXISTS idx_suppliers_user_id ON suppliers(user_id);
CREATE INDEX IF NOT EXISTS idx_products_user_id ON products(user_id);
CREATE INDEX IF NOT EXISTS idx_sales_user_id_date ON sales(user_id, sale_date DESC);
CREATE INDEX IF NOT EXISTS idx_product_sizes_user_product ON product_sizes(user_id, product_id);
