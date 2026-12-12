
import { useState } from "react";

function ProductForm({
  initialData,
  onSubmit,
  onClose,
  submitText
}) {
  const [form, setForm] = useState(() => ({
    name: initialData?.name || "",
    sku: initialData?.sku || "",
    category: initialData?.category || "",
    stock: initialData?.stock ?? "",
    price: initialData?.price ?? ""
  }));

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    onSubmit({
      ...form,
      stock: Number(form.stock),
      price: Number(form.price)
    });
  };

  return (
    <form onSubmit={handleSubmit}>
      <label>Product Name</label>
      <input
        type="text"
        name="name"
        required
        value={form.name}
        onChange={handleChange}
        placeholder="Enter product name"
      />

      <label>SKU</label>
      <input
        type="text"
        name="sku"
        required
        value={form.sku}
        onChange={handleChange}
        placeholder="PRD-005"
      />

      <label>Category</label>
      <input
        type="text"
        name="category"
        required
        value={form.category}
        onChange={handleChange}
        placeholder="Electronics"
      />

      <div className="form-row">
        <div>
          <label>Stock</label>
          <input
            type="number"
            name="stock"
            min="0"
            required
            value={form.stock}
            onChange={handleChange}
          />
        </div>

        <div>
          <label>Price ($)</label>
          <input
            type="number"
            name="price"
            min="0"
            step="0.01"
            required
            value={form.price}
            onChange={handleChange}
          />
        </div>
      </div>

      <div className="modal-actions">
        <button
          type="button"
          className="cancel-btn"
          onClick={onClose}
        >
          Cancel
        </button>

        <button type="submit" className="add-button">
          {submitText}
        </button>
      </div>
    </form>
  );
}

export default ProductForm;
