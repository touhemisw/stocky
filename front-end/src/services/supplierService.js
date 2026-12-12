
const API_URL = "https://stocky-backend-yeem.onrender.com/api/suppliers";

// GET ALL SUPPLIERS
export const getSuppliers = async () => {
  const response = await fetch(API_URL);

  if (!response.ok) {
    throw new Error("Failed to fetch suppliers");
  }

  return await response.json();
};

// GET SUPPLIER BY ID
export const getSupplierById = async (id) => {
  const response = await fetch(`${API_URL}/${id}`);

  if (!response.ok) {
    throw new Error("Failed to fetch supplier");
  }

  return await response.json();
};

// ADD SUPPLIER
export const createSupplier = async (supplier) => {
  const response = await fetch(API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(supplier)
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Error adding supplier");
  }

  return data;
};

// UPDATE SUPPLIER
export const updateSupplier = async (id, supplier) => {
  const response = await fetch(`${API_URL}/${id}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(supplier)
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Error updating supplier");
  }

  return data;
};

// DELETE SUPPLIER
export const deleteSupplier = async (id) => {
  const response = await fetch(`${API_URL}/${id}`, {
    method: "DELETE"
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Error deleting supplier");
  }

  return data;
};
