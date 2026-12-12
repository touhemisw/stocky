
import { useState } from "react";

import {
  ShoppingCart,
  Plus,
  Package,
  DollarSign
} from "lucide-react";

import { useProducts } from "../context/ProductContext.jsx";

function Sales() {
  const { products, sales, addSale } = useProducts();

  const [productId, setProductId] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");

  const selectedProduct = products.find(
    (product) => product.id === Number(productId)
  );

  const total = selectedProduct
    ? selectedProduct.price * Number(quantity)
    : 0;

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

    setMessage("");

    const result = await addSale({
      productId: Number(productId),
      quantity: Number(quantity)
    });

    setMessage(result.message);
    setMessageType(result.success ? "success" : "error");

    if (result.success) {
      setProductId("");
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
          <div className="stat-icon">
            <ShoppingCart size={24} />
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-info">
            <p>Items Sold</p>
            <h2>{totalItemsSold}</h2>
          </div>
          <div className="stat-icon">
            <Package size={24} />
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-info">
            <p>Sales Revenue</p>
            <h2>${totalRevenue.toFixed(2)}</h2>
          </div>
          <div className="stat-icon">
            <DollarSign size={24} />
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
              onChange={(e) => setProductId(e.target.value)}
            >
              <option value="">Choose a product</option>

              {products.map((product) => (
                <option
                  key={product.id}
                  value={product.id}
                  disabled={product.stock <= 0}
                >
                  {product.name} — Stock: {product.stock}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label>Quantity</label>

            <input
              type="number"
              min="1"
              max={selectedProduct?.stock || undefined}
              required
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
            />
          </div>

          <div className="sale-total">
            <span>Total Price</span>
            <strong>${total.toFixed(2)}</strong>
          </div>

          <button
            type="submit"
            className="add-button"
            disabled={!selectedProduct || selectedProduct.stock <= 0}
          >
            <Plus size={18} />
            Confirm Sale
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
                  <td colSpan="5">No sales recorded yet.</td>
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
