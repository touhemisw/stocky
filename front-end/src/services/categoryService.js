import { apiRequest } from "./api";
const PATH = "/api/categories";
export const getCategories = () => apiRequest(PATH);
export const createCategory = (name) => apiRequest(PATH, { method: "POST", body: JSON.stringify({ name }) });
export const removeCategory = (id) => apiRequest(`${PATH}/${id}`, { method: "DELETE" });
