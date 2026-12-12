
import {
  Package,
  ShoppingCart,
  AlertTriangle,
  DollarSign
} from "lucide-react";

import { useProducts } from "../context/productContext.jsx";

function Dashboard() {
  const { products, sales } = useProducts();

  const lowStock = products.filter(
    (product) => product.stock <= 10
  ).length;

  const totalRevenue = sales.reduce(
    (sum, sale) => sum + Number(sale.total),
    0
  );

  const stats = [
    {
      title: "Total Products",
      value: products.length,
      icon: Package
    },
    {
      title: "Total Sales",
      value: sales.length,
      icon: ShoppingCart
    },
    {
      title: "Low Stock",
      value: lowStock,
      icon: AlertTriangle
    },
    {
      title: "Revenue",
      value: `$${totalRevenue.toFixed(2)}`,
      icon: DollarSign
    }
  ];

  const recentProducts = [...products].slice(-4).reverse();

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
            <h2>Recent Products</h2>
            <p>Overview of your latest inventory products</p>
          </div>
        </div>

        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Product Name</th>
                <th>SKU</th>
                <th>Category</th>
                <th>Stock</th>
                <th>Price</th>
                <th>Status</th>
              </tr>
            </thead>

            <tbody>
              {recentProducts.length > 0 ? (
                recentProducts.map((product) => (
                  <tr key={product.id}>
                    <td className="product-name">
                      {product.name}
                    </td>

                    <td>{product.sku}</td>
                    <td>{product.category}</td>
                    <td>{product.stock}</td>
                    <td>${Number(product.price).toFixed(2)}</td>

                    <td>
                      <span
                        className={`status ${
                          product.stock <= 5
                            ? "out-stock"
                            : product.stock <= 10
                            ? "low-stock"
                            : "in-stock"
                        }`}
                      >
                        {product.stock <= 5
                          ? "Low Stock"
                          : product.stock <= 10
                          ? "Warning"
                          : "In Stock"}
                      </span>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6">
                    No products available.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}

export default Dashboard;
