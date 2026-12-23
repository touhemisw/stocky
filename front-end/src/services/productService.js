import { apiRequest } from "./api";
const PATH = "/api/products";
export const getProducts = () => apiRequest(PATH);
export const createProduct = (product) => apiRequest(PATH, { method: "POST", body: JSON.stringify(product) });
export const updateProduct = (id, product) => apiRequest(`${PATH}/${id}`, { method: "PUT", body: JSON.stringify(product) });
export const deleteProduct = (id) => apiRequest(`${PATH}/${id}`, { method: "DELETE" });
