import { api } from "./api";

function buildQuery(params = {}) {
  const search = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      search.set(key, value);
    }
  });
  const qs = search.toString();
  return qs ? `?${qs}` : "";
}

// Turns a plain form object + File[] into FormData
// for multipart product creation/updates.
function toFormData(fields, imageFiles) {
  const formData = new FormData();
  Object.entries(fields).forEach(([key, value]) => {
    if (value !== undefined && value !== null) {
      formData.append(key, value);
    }
  });
  (imageFiles || []).forEach((file) => {
    formData.append("images", file);
  });
  return formData;
}

export const productApi = {
  getAll: (params) => api.get(`/products${buildQuery(params)}`),
  getById: (id) => api.get(`/products/${id}`),
  getMyProducts: () => api.get("/products/my-products"),

  create: (fields, imageFiles) => api.post("/products", toFormData(fields, imageFiles), true),
  update: (id, fields, imageFiles) => api.put(`/products/${id}`, toFormData(fields, imageFiles), true),
  updateStatus: (id, status) => api.patch(`/products/${id}/status`, { status }),
  remove: (id) => api.delete(`/products/${id}`),
};
