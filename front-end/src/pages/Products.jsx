
import { useState } from "react";

import {
  Plus,
  Search,
  Pencil,
  Trash2,
  Eye
} from "lucide-react";

import { stockStatus } from "../stockStatus.js";
import { useProducts } from "../context/productContext.jsx";

import AddProduct from "../forms/AddProduct";
import EditProduct from "../forms/EditProduct";
import ProductDetails from "../components/ProductDetails";

function Products() {
  const {
    products,
    addProduct,
    updateProduct,
    deleteProduct
  } = useProducts();

  const [showModal, setShowModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [viewingProduct, setViewingProduct] = useState(null);

  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");

  const categories = [
    "All",
    ...new Set(products.map((product) => product.category))
  ];

  const filteredProducts = products.filter((product) => {
    const matchesSearch =
      product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      product.sku.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesCategory =
      selectedCategory === "All" ||
      product.category === selectedCategory;

    return matchesSearch && matchesCategory;
  });

  const handleDelete = (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this product?"
    );

    if (confirmDelete) {
      deleteProduct(id);
    }
  };

  return (
    <main className="dashboard">
      <section className="products-section">
        <div className="section-header">
          <div>
            <h2>All Products</h2>
            <p>Manage and monitor your inventory</p>
          </div>

          <button
            className="add-button"
            onClick={() => setShowModal(true)}
          >
            <Plus size={18} />
            Add Product
          </button>
        </div>

        <div className="table-toolbar">
          <div className="table-search">
            <Search size={18} />

            <input
              type="text"
              placeholder="Search products..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <select
            className="category-filter"
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
          >
            {categories.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </div>

        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Product Name</th>
                <th>SKU</th>
                <th>Category</th>
                <th>Total Stock</th>
                <th>Sizes</th>
                <th>Price</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {filteredProducts.length > 0 ? (
                filteredProducts.map((product) => (
                  <tr key={product.id}>
                    <td className="product-name">
                      {product.name}
                    </td>

                    <td><span className="sku">{product.sku}</span></td>
                    <td>{product.category}</td>
                    <td>{product.totalStock}</td>

                    <td>
                      {product.sizes.length > 0 ? (
                        <div className="size-chips compact" aria-label="Sizes">
                          {product.sizes.map((item) => (
                            <span
                              key={item.size}
                              className={`size-tag ${item.stock <= 0 ? "sold-out" : ""}`}
                              title={`${item.size}: ${item.stock} in stock`}
                            >
                              {item.size}
                            </span>
                          ))}
                        </div>
                      ) : (
                        <span className="muted">No sizes</span>
                      )}
                    </td>

                    <td>${product.price.toFixed(2)}</td>

                    <td>
                      <span className={`status ${stockStatus(product.totalStock).tone}`}>
                        {stockStatus(product.totalStock).label}
                      </span>
                    </td>

                    <td>
                      <div className="action-buttons">
                        <button
                          className="edit-btn"
                          title="View sizes"
                          aria-label="View sizes"
                          onClick={() => setViewingProduct(product)}
                        >
                          <Eye size={16} />
                        </button>

                        <button
                          className="edit-btn"
                          title="Edit"
                          onClick={() => setEditingProduct(product)}
                        >
                          <Pencil size={16} />
                        </button>

                        <button
                          className="delete-btn"
                          title="Delete"
                          onClick={() => handleDelete(product.id)}
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="8">
                    No products found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {showModal && (
        <AddProduct
          onClose={() => setShowModal(false)}
          onAdd={addProduct}
        />
      )}

      {viewingProduct && (
        <ProductDetails
          product={products.find((p) => p.id === viewingProduct.id) || viewingProduct}
          onClose={() => setViewingProduct(null)}
        />
      )}

      {editingProduct && (
        <EditProduct
          product={editingProduct}
          onClose={() => setEditingProduct(null)}
          onUpdate={updateProduct}
        />
      )}
    </main>
  );
}

export default Products;
