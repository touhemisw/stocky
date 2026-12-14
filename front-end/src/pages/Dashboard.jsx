

import { stockStatus } from "../stockStatus.js";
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
      value: products.length
    },
    {
      title: "Total Sales",
      value: sales.length
    },
    {
      title: "Low Stock",
      value: lowStock
    },
    {
      title: "Revenue",
      value: `$${totalRevenue.toFixed(2)}`
    }
  ];

  const recentProducts = [...products].slice(-4).reverse();

  return (
    <main className="dashboard">
      <div className="stats-grid">
        {stats.map((item) => {

          return (
            <div className="stat-card" key={item.title}>
              <div className="stat-info">
                <p>{item.title}</p>
                <h2>{item.value}</h2>
              </div>
            </div>
          );
        })}
      </div>

      <section className="products-section">
        <div className="section-header">
          <h2>To restock</h2>
        </div>
        {lowStock === 0 ? (
          <p className="muted">No product needs restocking</p>
        ) : (
          <ul className="restock">
            {products
              .filter((p) => p.stock <= 10)
              .sort((a, b) => a.stock - b.stock)
              .map((p) => (
                <li key={p.id}>
                  <span className="sku">{p.sku}</span>
                  <span>{p.name}</span>
                  <span className={`gauge ${stockStatus(p.stock).tone}`}>
                    <i style={{ width: `${p.stock * 10}%` }} />
                  </span>
                  <span>{p.stock} left</span>
                </li>
              ))}
          </ul>
        )}
      </section>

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

                    <td><span className="sku">{product.sku}</span></td>
                    <td>{product.category}</td>
                    <td>{product.stock}</td>
                    <td>${Number(product.price).toFixed(2)}</td>

                    <td>
                      <span className={`status ${stockStatus(product.stock).tone}`}>
                        {stockStatus(product.stock).label}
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
