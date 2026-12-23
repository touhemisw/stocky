
import { useState } from "react";

import {
  Plus
} from "lucide-react";

import { useProducts } from "../context/productContext.jsx";

function Sales() {
  const { products, sales, addSale } = useProducts();

  const [productId, setProductId] = useState("");
  const [size, setSize] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");

  const selectedProduct = products.find(
    (product) => String(product.id) === String(productId)
  );

  const selectedSize = selectedProduct?.sizes.find(
    (item) => item.size === size
  );
  const available = selectedSize?.stock ?? 0;
  const amount = Number(quantity);
  const validQuantity = Number.isInteger(amount) && amount >= 1;
  const exceedsStock = Boolean(selectedSize) && validQuantity && amount > available;

  const total = selectedProduct && validQuantity
    ? selectedProduct.price * amount
    : 0;

  const canSubmit =
    Boolean(selectedSize) && available > 0 && validQuantity && !exceedsStock && !submitting;

  const handleProductChange = (value) => {
    setProductId(value);
    setQuantity(1);
    const prod = products.find((p) => p.id === Number(value));
    const inStockSizes = prod?.sizes.filter((s) => s.stock > 0) || [];
    setSize(inStockSizes.length === 1 ? inStockSizes[0].size : "");
  };

  const totalRevenue = sales.reduce(
    (sum, sale) => sum + sale.total,
    0
  );

  const totalItemsSold = sales.reduce(
    (sum, sale) => sum + sale.quantity,
    0
  );

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!canSubmit) return;

    setMessage("");
    setSubmitting(true);

    const result = await addSale({
      productId: Number(productId),
      size,
      quantity: amount
    });

    setSubmitting(false);
    setMessage(result.message);
    setMessageType(result.success ? "success" : "error");

    if (result.success) {
      setProductId("");
      setSize("");
      setQuantity(1);
    }
  };

  return (
    <main className="dashboard">
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-info">
            <p>Total Sales</p>
            <h2>{sales.length}</h2>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-info">
            <p>Items Sold</p>
            <h2>{totalItemsSold}</h2>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-info">
            <p>Sales Revenue</p>
            <h2>${totalRevenue.toFixed(2)}</h2>
          </div>
        </div>
      </div>

      <section className="products-section">
        <div className="section-header">
          <div>
            <h2>New Sale</h2>
            <p>Record a new product sale.</p>
          </div>
        </div>

        <form className="sale-form" onSubmit={handleSubmit}>
          <div>
            <label>Select Product</label>

            <select
              required
              value={productId}
              onChange={(e) => handleProductChange(e.target.value)}
            >
              <option value="">Choose a product</option>

              {products.map((product) => (
                <option
                  key={product.id}
                  value={product.id}
                  disabled={product.totalStock <= 0}
                >
                  {product.name} — Total stock: {product.totalStock}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label>Size</label>

            <select
              required
              value={size}
              disabled={!productId}
              onChange={(e) => {
                setSize(e.target.value);
                setQuantity(1);
              }}
            >
              <option value="">
                {productId ? "Choose a size" : "Select a product first"}
              </option>

              {selectedProduct?.sizes.map((item) => (
                <option
                  key={item.size}
                  value={item.size}
                  disabled={item.stock <= 0}
                >
                  {item.size} — {item.stock > 0 ? `${item.stock} in stock` : "Out of stock"}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label>Quantity</label>

            <input
              type="number"
              min="1"
              step="1"
              max={selectedSize ? available : undefined}
              required
              disabled={!selectedSize}
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
            />

            {exceedsStock && (
              <p className="field-hint error">Only {available} available in size {size}.</p>
            )}
          </div>

          <div className="sale-total">
            <span>Total Price</span>
            <strong>${total.toFixed(2)}</strong>
          </div>

          <button
            type="submit"
            className="add-button"
            disabled={!canSubmit}
          >
            <Plus size={18} />
            {submitting ? "Saving..." : "Confirm Sale"}
          </button>
        </form>

        {message && (
          <p className={`category-message ${messageType}`}>
            {message}
          </p>
        )}
      </section>

      <section className="products-section">
        <div className="section-header">
          <div>
            <h2>Sales History</h2>
            <p>All recorded sales.</p>
          </div>
        </div>

        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Product</th>
                <th>SKU</th>
                <th>Size</th>
                <th>Quantity</th>
                <th>Unit Price</th>
                <th>Total</th>
                <th>Date</th>
              </tr>
            </thead>

            <tbody>
              {sales.length > 0 ? (
                sales.map((sale) => (
                  <tr key={sale.id}>
                    <td className="product-name">
                      {sale.productName}
                    </td>
                    <td>{sale.sku ? <span className="sku">{sale.sku}</span> : "—"}</td>
                    <td>{sale.size ? <span className="size-tag">{sale.size}</span> : "—"}</td>
                    <td>{sale.quantity}</td>
                    <td>${sale.unitPrice.toFixed(2)}</td>
                    <td>${sale.total.toFixed(2)}</td>
                    <td>
                      {new Date(sale.date).toLocaleString()}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="7">No sales recorded yet.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}

export default Sales;
