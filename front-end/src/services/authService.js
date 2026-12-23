import { apiRequest } from "./api";

export const getCurrentUser = () => apiRequest("/api/auth/me");
export const login = (credentials) => apiRequest("/api/auth/login", {
  method: "POST",
  body: JSON.stringify(credentials)
});
export const register = (account) => apiRequest("/api/auth/register", {
  method: "POST",
  body: JSON.stringify(account)
});
export const logout = () => apiRequest("/api/auth/logout", { method: "POST" });
