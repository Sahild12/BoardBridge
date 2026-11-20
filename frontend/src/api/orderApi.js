import { api } from "./api";

export const orderApi = {
  create: (shippingAddress) => api.post("/orders", { shippingAddress }),
  getAll: () => api.get("/orders"),
  getById: (id) => api.get(`/orders/${id}`),
  cancel: (id) => api.patch(`/orders/${id}/cancel`),
};
