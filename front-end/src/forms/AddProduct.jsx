
import ProductForm from "../components/ProductForm";

function AddProduct({ onClose, onAdd }) {
  const handleAdd = async (formData) => {
    const success = await onAdd(formData);

    if (success) {
      onClose();
    }
  };

  return (
    <div className="modal-overlay">
      <div className="modal">
        <div className="modal-header">
          <h2>Add New Product</h2>

          <button type="button" onClick={onClose}>
            ×
          </button>
        </div>

        <ProductForm
          onSubmit={handleAdd}
          onClose={onClose}
          submitText="Save Product"
        />
      </div>
    </div>
  );
}

export default AddProduct;
