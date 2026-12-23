
export const API_BASE_URL = (
  import.meta.env.VITE_API_URL ||
  "https://stocky-backend-yeem.onrender.com"
).replace(/\/$/, "");

export async function apiRequest(path, options = {}) {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    credentials: "include",
    headers: {
      "X-Stocky-Request": "1",
      ...(options.body ? { "Content-Type": "application/json" } : {}),
      ...(options.headers || {})
    }
  });

  const data =
    response.status === 204
      ? null
      : await response.json().catch(() => ({}));

  if (!response.ok) {
    const error = new Error(
      data?.message || "Something went wrong. Please try again."
    );
    error.status = response.status;
    error.code = data?.code;
    throw error;
  }

  return data;
}
