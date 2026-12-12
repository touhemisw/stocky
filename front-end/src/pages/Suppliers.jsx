
import { useState } from "react";

import {
  Truck,
  Plus,
  Search,
  Pencil,
  Trash2,
  Mail,
  Phone,
  MapPin,
  Package,
  X
} from "lucide-react";

import { useProducts } from "../context/productContext.jsx";

function Suppliers() {
  const {
    suppliers,
    products,
    addSupplier,
    updateSupplier,
    deleteSupplier
  } = useProducts();

  const [search, setSearch] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editingSupplier, setEditingSupplier] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    address: ""
  });

  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");

  // SEARCH SUPPLIERS
  const filteredSuppliers = suppliers.filter((supplier) =>
    (supplier.name || "").toLowerCase().includes(search.toLowerCase()) ||
    (supplier.email || "").toLowerCase().includes(search.toLowerCase()) ||
    (supplier.phone || "").toLowerCase().includes(search.toLowerCase())
  );

  // COUNT PRODUCTS
  const getProductCount = (supplierId) => {
    return products.filter(
      (product) => Number(product.supplierId) === Number(supplierId)
    ).length;
  };

  // OPEN ADD MODAL
  const openAddModal = () => {
    setEditingSupplier(null);

    setForm({
      name: "",
      email: "",
      phone: "",
      address: ""
    });

    setShowModal(true);
    setMessage("");
  };

  // OPEN EDIT MODAL
  const openEditModal = (supplier) => {
    setEditingSupplier(supplier);

    setForm({
      name: supplier.name || "",
      email: supplier.email || "",
      phone: supplier.phone || "",
      address: supplier.address || ""
    });

    setShowModal(true);
    setMessage("");
  };

  // HANDLE INPUTS
  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  // ADD / UPDATE SUPPLIER
  const handleSubmit = async (e) => {
    e.preventDefault();

    const supplierData = {
      name: form.name.trim(),
      email: form.email.trim(),
      phone: form.phone.trim(),
      address: form.address.trim()
    };

    if (!supplierData.name) return;

    setSubmitting(true);

    try {
      let success;

      if (editingSupplier) {
        success = await updateSupplier({
          ...supplierData,
          id: editingSupplier.id
        });
      } else {
        success = await addSupplier(supplierData);
      }

      if (success) {
        setMessage(
          editingSupplier
            ? "Supplier updated successfully."
            : "Supplier added successfully."
        );

        setMessageType("success");
        setShowModal(false);
      } else {
        setMessage("Operation failed. Please try again.");
        setMessageType("error");
      }
    } finally {
      setSubmitting(false);
    }
  };

  // DELETE SUPPLIER
  const handleDelete = async (supplier) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete ${supplier.name}?`
    );

    if (!confirmed) return;

    const deleted = await deleteSupplier(supplier.id);

    if (!deleted) {
      setMessage(
        "Cannot delete this supplier because products are linked to it."
      );
      setMessageType("error");
      return;
    }

    setMessage("Supplier deleted successfully.");
    setMessageType("success");
  };

  return (
    <main className="dashboard">

      {/* STATISTICS */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-info">
            <p>Total Suppliers</p>
            <h2>{suppliers.length}</h2>
          </div>

          <div className="stat-icon">
            <Truck size={24} />
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-info">
            <p>Linked Products</p>
            <h2>
              {products.filter((product) => product.supplierId).length}
            </h2>
          </div>

          <div className="stat-icon">
            <Package size={24} />
          </div>
        </div>
      </div>

      {/* SUPPLIERS SECTION */}
      <section className="products-section">

        <div className="section-header">
          <div>
            <h2>All Suppliers</h2>
            <p>Manage your suppliers and their information.</p>
          </div>

          <button
            className="add-button"
            onClick={openAddModal}
            type="button"
          >
            <Plus size={18} />
            Add Supplier
          </button>
        </div>

        {/* SEARCH */}
        <div className="table-toolbar">
          <div className="table-search">
            <Search size={18} />

            <input
              type="text"
              placeholder="Search suppliers..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        {message && (
          <p className={`category-message ${messageType}`}>
            {message}
          </p>
        )}

        {/* SUPPLIERS TABLE */}
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Supplier</th>
                <th>Email</th>
                <th>Phone</th>
                <th>Address</th>
                <th>Products</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {filteredSuppliers.length > 0 ? (
                filteredSuppliers.map((supplier) => (
                  <tr key={supplier.id}>
                    <td className="product-name">
                      <Truck size={17} />
                      {" "}{supplier.name}
                    </td>

                    <td>
                      <Mail size={15} />
                      {" "}{supplier.email}
                    </td>

                    <td>
                      <Phone size={15} />
                      {" "}{supplier.phone}
                    </td>

                    <td>
                      <MapPin size={15} />
                      {" "}{supplier.address}
                    </td>

                    <td>
                      <span className="supplier-count">
                        {getProductCount(supplier.id)}
                      </span>
                    </td>

                    <td>
                      <div className="action-buttons">
                        <button
                          type="button"
                          className="edit-btn"
                          title="Edit supplier"
                          onClick={() => openEditModal(supplier)}
                        >
                          <Pencil size={17} />
                        </button>

                        <button
                          type="button"
                          className="delete-btn"
                          title="Delete supplier"
                          onClick={() => handleDelete(supplier)}
                        >
                          <Trash2 size={17} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6" className="empty-message">
                    No suppliers found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* ADD / EDIT MODAL */}
      {showModal && (
        <div className="modal-overlay">
          <div className="modal supplier-modal">

            <div className="modal-header">
              <h2>
                {editingSupplier
                  ? "Edit Supplier"
                  : "Add New Supplier"}
              </h2>

              <button
                type="button"
                onClick={() => setShowModal(false)}
                disabled={submitting}
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <label>Supplier Name</label>
              <input
                type="text"
                name="name"
                placeholder="Enter supplier name"
                value={form.name}
                onChange={handleChange}
                required
              />

              <label>Email Address</label>
              <input
                type="email"
                name="email"
                placeholder="example@email.com"
                value={form.email}
                onChange={handleChange}
                required
              />

              <label>Phone Number</label>
              <input
                type="text"
                name="phone"
                placeholder="+216 XX XXX XXX"
                value={form.phone}
                onChange={handleChange}
                required
              />

              <label>Address</label>
              <input
                type="text"
                name="address"
                placeholder="Enter supplier address"
                value={form.address}
                onChange={handleChange}
                required
              />

              <div className="modal-actions">
                <button
                  type="button"
                  className="cancel-btn"
                  onClick={() => setShowModal(false)}
                  disabled={submitting}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="add-button"
                  disabled={submitting}
                >
                  {submitting
                    ? "Saving..."
                    : editingSupplier
                    ? "Save Changes"
                    : "Add Supplier"}
                </button>
              </div>
            </form>

          </div>
        </div>
      )}

    </main>
  );
}

export default Suppliers;
