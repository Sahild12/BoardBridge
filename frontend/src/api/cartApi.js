import { api } from "./api";

export const cartApi = {
  get: () => api.get("/cart"),
  addItem: (productId, quantity = 1) => api.post("/cart/items", { productId, quantity }),
  increase: (productId) => api.put(`/cart/items/${productId}`, { action: "increase" }),
  decrease: (productId) => api.put(`/cart/items/${productId}`, { action: "decrease" }),
  setQuantity: (productId, quantity) => api.put(`/cart/items/${productId}`, { quantity }),
  removeItem: (productId) => api.delete(`/cart/items/${productId}`),
  clear: () => api.delete("/cart"),
};
