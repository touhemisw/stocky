
import { useState } from "react";

import {
  Plus,
  Search,
  Pencil,
  Trash2
} from "lucide-react";

import { useProducts } from "../context/productContext.jsx";

import AddProduct from "../forms/AddProduct";
import EditProduct from "../forms/EditProduct";

function Products() {
  const {
    products,
    addProduct,
    updateProduct,
    deleteProduct
  } = useProducts();

  const [showModal, setShowModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);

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
                <th>Stock</th>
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

                    <td>{product.sku}</td>
                    <td>{product.category}</td>
                    <td>{product.stock}</td>
                    <td>${product.price.toFixed(2)}</td>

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

                    <td>
                      <div className="action-buttons">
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
                  <td colSpan="7">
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
