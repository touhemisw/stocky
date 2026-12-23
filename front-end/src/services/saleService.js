import { apiRequest } from "./api";
const PATH = "/api/sales";
export const getSales = () => apiRequest(PATH);
export const createSale = (sale) => apiRequest(PATH, { method: "POST", body: JSON.stringify(sale) });
export const deleteSale = (id) => apiRequest(`${PATH}/${id}`, { method: "DELETE" });
