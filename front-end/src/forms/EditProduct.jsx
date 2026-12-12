
import ProductForm from "../components/ProductForm";

function EditProduct({ product, onClose, onUpdate }) {
  const handleUpdate = async (formData) => {
    const success = await onUpdate({
      ...formData,
      id: product.id
    });

    if (success) {
      onClose();
    }
  };

  return (
    <div className="modal-overlay">
      <div className="modal">
        <div className="modal-header">
          <h2>Edit Product</h2>

          <button type="button" onClick={onClose}>
            ×
          </button>
        </div>

        <ProductForm
          initialData={product}
          onSubmit={handleUpdate}
          onClose={onClose}
          submitText="Save Changes"
        />
      </div>
    </div>
  );
}

export default EditProduct;
