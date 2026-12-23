

import { stockStatus } from "../stockStatus.js";
import { useProducts } from "../context/productContext.jsx";

function Dashboard() {
  const { products, sales } = useProducts();

  // Totals come from the sizes of each product (one count per product).
  const totalInventory = products.reduce(
    (sum, product) => sum + product.totalStock,
    0
  );

  const restockProducts = products.filter(
    (product) => product.totalStock <= 10
  );
  const lowStock = restockProducts.length;
  const outOfStock = products.filter(
    (product) => product.totalStock <= 0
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
      title: "Total Inventory",
      value: totalInventory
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
      <div className="stats-grid stats-grid-5">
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
          <div>
            <h2>To restock</h2>
            {outOfStock > 0 && <p>{outOfStock} out of stock</p>}
          </div>
        </div>
        {lowStock === 0 ? (
          <p className="muted">No product needs restocking</p>
        ) : (
          <ul className="restock">
            {[...restockProducts]
              .sort((a, b) => a.totalStock - b.totalStock)
              .map((p) => (
                <li key={p.id}>
                  <span className="sku">{p.sku}</span>
                  <span>
                    {p.name}
                    {p.sizes.some((item) => item.stock <= 5) && (
                      <span className="restock-sizes">
                        {p.sizes
                          .filter((item) => item.stock <= 5)
                          .map((item) => (
                            <span
                              key={item.size}
                              className={`size-tag ${item.stock <= 0 ? "sold-out" : ""}`}
                              title={`${item.size}: ${item.stock} left`}
                            >
                              {item.size} · {item.stock}
                            </span>
                          ))}
                      </span>
                    )}
                  </span>
                  <span className={`gauge ${stockStatus(p.totalStock).tone}`}>
                    <i style={{ width: `${Math.min(p.totalStock * 10, 100)}%` }} />
                  </span>
                  <span>{p.totalStock} left</span>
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
                <th>Total Stock</th>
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
                    <td>{product.totalStock}</td>
                    <td>${Number(product.price).toFixed(2)}</td>

                    <td>
                      <span className={`status ${stockStatus(product.totalStock).tone}`}>
                        {stockStatus(product.totalStock).label}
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
