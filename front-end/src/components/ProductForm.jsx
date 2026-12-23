import { useState } from "react";
import { X } from "lucide-react";
import { CLOTHING_SIZES, NUMERIC_SIZES, sortBySize } from "../sizes.js";

const isValidQuantity = (value) => /^\d+$/.test(String(value).trim());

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
    price: initialData?.price ?? ""
  }));

  // [{ size: "M", stock: "10" }] - quantities stay strings while typing
  const [sizes, setSizes] = useState(() =>
    sortBySize((initialData?.sizes || []).map((item) => ({
      size: item.size,
      stock: String(item.stock)
    })))
  );
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const selected = new Set(sizes.map((item) => item.size));
  const totalStock = sizes.reduce(
    (sum, item) => sum + (isValidQuantity(item.stock) ? Number(item.stock) : 0),
    0
  );

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const addSize = (size) => {
    if (selected.has(size)) return;
    setError("");
    setSizes((prev) => sortBySize([...prev, { size, stock: "0" }]));
  };

  const removeSize = (size) => {
    setSizes((prev) => prev.filter((item) => item.size !== size));
  };

  const changeStock = (size, value) => {
    setSizes((prev) =>
      prev.map((item) => (item.size === size ? { ...item, stock: value } : item))
    );
  };

  const invalidSizes = sizes.filter((item) => !isValidQuantity(item.stock));

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (sizes.length === 0) {
      setError("Add at least one size.");
      return;
    }
    if (invalidSizes.length > 0) {
      setError(`Enter a whole number (0 or more) for size ${invalidSizes.map((i) => i.size).join(", ")}.`);
      return;
    }

    setError("");
    setSubmitting(true);
    try {
      await onSubmit({
        ...form,
        price: Number(form.price),
        sizes: sizes.map((item) => ({ size: item.size, stock: Number(item.stock) }))
      });
    } finally {
      setSubmitting(false);
    }
  };

  const renderPicker = (label, list) => (
    <div className="size-group">
      <span className="size-group-label">{label}</span>
      <div className="size-chips">
        {list.map((size) => (
          <button
            key={size}
            type="button"
            className={`size-chip ${selected.has(size) ? "selected" : ""}`}
            disabled={selected.has(size)}
            onClick={() => addSize(size)}
            aria-label={`Add size ${size}`}
          >
            {size}
          </button>
        ))}
      </div>
    </div>
  );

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

      <fieldset className="size-stock">
        <legend>Size &amp; Stock</legend>

        {renderPicker("Clothing", CLOTHING_SIZES)}
        {renderPicker("Shoes", NUMERIC_SIZES)}

        {sizes.length > 0 ? (
          <ul className="size-rows">
            {sizes.map((item) => {
              const invalid = !isValidQuantity(item.stock);
              return (
                <li key={item.size} className="size-row">
                  <span className="size-tag">{item.size}</span>
                  <input
                    type="number"
                    min="0"
                    step="1"
                    inputMode="numeric"
                    value={item.stock}
                    aria-label={`Stock for size ${item.size}`}
                    aria-invalid={invalid}
                    className={invalid ? "invalid" : ""}
                    onChange={(e) => changeStock(item.size, e.target.value)}
                  />
                  <button
                    type="button"
                    className="size-remove"
                    onClick={() => removeSize(item.size)}
                    aria-label={`Remove size ${item.size}`}
                    title="Remove size"
                  >
                    <X size={16} />
                  </button>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="muted">Pick the sizes you carry, then set the stock for each.</p>
        )}

        <div className="size-total">
          <span>Total Stock</span>
          <strong>{totalStock}</strong>
        </div>
      </fieldset>

      {error && <p className="form-error" role="alert">{error}</p>}

      <div className="modal-actions">
        <button
          type="button"
          className="cancel-btn"
          onClick={onClose}
        >
          Cancel
        </button>

        <button type="submit" className="add-button" disabled={submitting}>
          {submitting ? "Saving..." : submitText}
        </button>
      </div>
    </form>
  );
}

export default ProductForm;
