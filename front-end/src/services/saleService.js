
const API_URL = "https://stocky-backend-yeem.onrender.com/api/sales";

// GET ALL SALES
export const getSales = async () => {
  const response = await fetch(API_URL);

  if (!response.ok) {
    throw new Error("Failed to fetch sales");
  }

  return await response.json();
};

// ADD SALE
export const createSale = async (sale) => {
  const response = await fetch(API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(sale)
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Error recording sale");
  }

  return data;
};

// DELETE SALE
export const deleteSale = async (id) => {
  const response = await fetch(`${API_URL}/${id}`, {
    method: "DELETE"
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Error deleting sale");
  }

  return data;
};
