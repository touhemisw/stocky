
import {
  BarChart3,
  Package,
  DollarSign,
  ShoppingCart,
  AlertTriangle
} from "lucide-react";

import { useProducts } from "../context/productContext.jsx";

function Reports() {
  const { products, sales, categories } = useProducts();

  const revenue = sales.reduce(
    (sum, sale) => sum + sale.total,
    0
  );

  const itemsSold = sales.reduce(
    (sum, sale) => sum + sale.quantity,
    0
  );

  const lowStock = products.filter(
    (product) => product.stock <= 10
  );

  const stats = [
    {
      title: "Total Products",
      value: products.length,
      icon: Package
    },
    {
      title: "Total Revenue",
      value: `$${revenue.toFixed(2)}`,
      icon: DollarSign
    },
    {
      title: "Items Sold",
      value: itemsSold,
      icon: ShoppingCart
    },
    {
      title: "Low Stock Items",
      value: lowStock.length,
      icon: AlertTriangle
    }
  ];

  return (
    <main className="dashboard">
      <div className="stats-grid">
        {stats.map((item) => {
          const Icon = item.icon;

          return (
            <div className="stat-card" key={item.title}>
              <div className="stat-info">
                <p>{item.title}</p>
                <h2>{item.value}</h2>
              </div>

              <div className="stat-icon">
                <Icon size={24} />
              </div>
            </div>
          );
        })}
      </div>

      <section className="products-section">
        <div className="section-header">
          <div>
            <h2>Inventory Report</h2>
            <p>Stock distribution by category.</p>
          </div>
        </div>

        <div className="report-list">
          {categories.map((category) => {
            const categoryProducts = products.filter(
              (product) => product.category === category
            );

            const quantity = categoryProducts.reduce(
              (sum, product) => sum + product.stock,
              0
            );

            return (
              <div className="report-item" key={category}>
                <div>
                  <h3>{category}</h3>
                  <p>{categoryProducts.length} products</p>
                </div>

                <strong>{quantity} units</strong>
              </div>
            );
          })}
        </div>
      </section>

      <section className="products-section">
        <div className="section-header">
          <div>
            <h2>Low Stock Products</h2>
            <p>Products that need restocking.</p>
          </div>
        </div>

        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Product</th>
                <th>SKU</th>
                <th>Stock</th>
                <th>Status</th>
              </tr>
            </thead>

            <tbody>
              {lowStock.length > 0 ? (
                lowStock.map((product) => (
                  <tr key={product.id}>
                    <td className="product-name">{product.name}</td>
                    <td>{product.sku}</td>
                    <td>{product.stock}</td>
                    <td>
                      <span className="status low-stock">
                        Low Stock
                      </span>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="4">All products have sufficient stock.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}

export default Reports;
