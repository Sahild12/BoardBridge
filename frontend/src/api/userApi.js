import { api } from "./api";

export const userApi = {
  getProfile: () => api.get("/users/me"),
  updateProfile: (fields) => api.put("/users/me", fields),
  getMyProducts: () => api.get("/users/my-products"),
  getMyOrders: () => api.get("/users/my-orders"),
  getDashboard: () => api.get("/users/dashboard"),
};
