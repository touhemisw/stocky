import { stockStatus } from "../stockStatus.js";

function ProductDetails({ product, onClose }) {
  const total = product.totalStock;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-label={`${product.name} details`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <h2>{product.name}</h2>
          <button type="button" onClick={onClose} aria-label="Close">×</button>
        </div>

        <dl className="detail-list">
          <div><dt>SKU</dt><dd><span className="sku">{product.sku}</span></dd></div>
          <div><dt>Category</dt><dd>{product.category}</dd></div>
          <div><dt>Price</dt><dd>${product.price.toFixed(2)}</dd></div>
          <div>
            <dt>Status</dt>
            <dd>
              <span className={`status ${stockStatus(total).tone}`}>{stockStatus(total).label}</span>
            </dd>
          </div>
        </dl>

        <table className="size-table">
          <thead>
            <tr><th>Size</th><th>Stock</th><th>Availability</th></tr>
          </thead>
          <tbody>
            {product.sizes.map((item) => (
              <tr key={item.size}>
                <td data-label="Size"><span className="size-tag">{item.size}</span></td>
                <td data-label="Stock">{item.stock}</td>
                <td data-label="Availability">
                  <span className={`status ${stockStatus(item.stock).tone}`}>{stockStatus(item.stock).label}</span>
                </td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr><td>Total</td><td colSpan="2"><strong>{total}</strong></td></tr>
          </tfoot>
        </table>

        <div className="modal-actions">
          <button type="button" className="cancel-btn" onClick={onClose}>Close</button>
        </div>
      </div>
    </div>
  );
}

export default ProductDetails;
