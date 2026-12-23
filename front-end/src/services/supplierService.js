import { apiRequest } from "./api";
const PATH = "/api/suppliers";
export const getSuppliers = () => apiRequest(PATH);
export const getSupplierById = (id) => apiRequest(`${PATH}/${id}`);
export const createSupplier = (supplier) => apiRequest(PATH, { method: "POST", body: JSON.stringify(supplier) });
export const updateSupplier = (id, supplier) => apiRequest(`${PATH}/${id}`, { method: "PUT", body: JSON.stringify(supplier) });
export const deleteSupplier = (id) => apiRequest(`${PATH}/${id}`, { method: "DELETE" });
