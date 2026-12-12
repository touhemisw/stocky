
import { useState } from "react";

import {
  Tags,
  Plus,
  Trash2,
  Package
} from "lucide-react";

import { useProducts } from "../context/productContext.jsx";

function Categories() {
  const {
    products,
    categories,
    addCategory,
    deleteCategory
  } = useProducts();

  const [categoryName, setCategoryName] = useState("");
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // ADD CATEGORY
  const handleAddCategory = async (e) => {
    e.preventDefault();

    if (!categoryName.trim()) {
      setMessage("Category name is required.");
      setMessageType("error");
      return;
    }

    setSubmitting(true);

    const success = await addCategory(categoryName);

    if (success) {
      setMessage("Category added successfully!");
      setMessageType("success");
      setCategoryName("");
    } else {
      setMessage("Category already exists or an error occurred.");
      setMessageType("error");
    }

    setSubmitting(false);
  };

  // DELETE CATEGORY
  const handleDeleteCategory = async (category) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${category.name}"?`
    );

    if (!confirmed) return;

    const success = await deleteCategory(category.id);

    if (success) {
      setMessage("Category deleted successfully!");
      setMessageType("success");
    } else {
      setMessage(
        "This category contains products or could not be deleted."
      );
      setMessageType("error");
    }
  };

  return (
    <main className="dashboard">
      <section className="products-section">

        <div className="section-header">
          <div>
            <h2>Categories Management</h2>
            <p>Organize and manage your product categories.</p>
          </div>
        </div>

        <form
          className="table-toolbar"
          onSubmit={handleAddCategory}
        >
          <div className="table-search">
            <Tags size={18} />

            <input
              type="text"
              placeholder="Enter category name..."
              value={categoryName}
              onChange={(e) => setCategoryName(e.target.value)}
              disabled={submitting}
            />
          </div>

          <button
            type="submit"
            className="add-button"
            disabled={submitting}
          >
            <Plus size={18} />
            {submitting ? "Adding..." : "Add Category"}
          </button>
        </form>

        {message && (
          <p className={`category-message ${messageType}`}>
            {message}
          </p>
        )}

        <div className="categories-grid">
          {categories.length > 0 ? (
            categories.map((category) => {
              const productCount = products.filter(
                (product) => product.category === category.name
              ).length;

              return (
                <div className="category-card" key={category.id}>
                  <div className="category-card-top">
                    <div className="category-icon">
                      <Tags size={23} />
                    </div>

                    <button
                      className="delete-btn"
                      title="Delete category"
                      onClick={() => handleDeleteCategory(category)}
                    >
                      <Trash2 size={17} />
                    </button>
                  </div>

                  <h3>{category.name}</h3>

                  <div className="category-card-bottom">
                    <Package size={17} />
                    <span>
                      {productCount}{" "}
                      {productCount === 1 ? "Product" : "Products"}
                    </span>
                  </div>
                </div>
              );
            })
          ) : (
            <p>No categories available.</p>
          )}
        </div>

      </section>
    </main>
  );
}

export default Categories;
