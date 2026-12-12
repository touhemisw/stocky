
const API_URL = "https://stocky-backend-yeem.onrender.com/api/categories";

// GET ALL CATEGORIES
export const getCategories = async () => {
  const response = await fetch(API_URL);

  if (!response.ok) {
    throw new Error("Failed to fetch categories");
  }

  return await response.json();
};

// ADD CATEGORY
export const createCategory = async (name) => {
  const response = await fetch(API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({ name })
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Error adding category");
  }

  return data;
};

// DELETE CATEGORY
export const removeCategory = async (id) => {
  const response = await fetch(`${API_URL}/${id}`, {
    method: "DELETE"
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Error deleting category");
  }

  return data;
};
