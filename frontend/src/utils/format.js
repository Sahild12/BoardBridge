// ==========================================
// Shared formatting/mapping helpers between
// the UI's friendly labels and the backend's
// enum values.
// ==========================================

export const CONDITION_UI_TO_BACKEND = {
  New: "NEW",
  "Like New": "LIKE_NEW",
  Used: "USED",
};

export const CONDITION_BACKEND_TO_UI = {
  NEW: "New",
  LIKE_NEW: "Like New",
  USED: "Used",
};

export function conditionToBackend(uiValue) {
  return CONDITION_UI_TO_BACKEND[uiValue] || uiValue;
}

export function conditionToUi(backendValue) {
  return CONDITION_BACKEND_TO_UI[backendValue] || backendValue;
}

export function resolveImageUrl(image) {
  if (!image) {
    return "https://images.unsplash.com/photo-1518770660439-4636190af475?w=600";
  }

  if (image.startsWith("http://") || image.startsWith("https://")) {
    return image;
  }

  const baseUrl = "http://localhost:5000";

  if (image.startsWith("/uploads/")) {
    return `${baseUrl}${image}`;
  }

  if (image.startsWith("uploads/")) {
    return `${baseUrl}/${image}`;
  }

  return `${baseUrl}/uploads/${image}`;
}

// Normalizes a product coming from the API into the
// flat shape the existing UI components were built for.
export function normalizeProduct(product) {
  if (!product) return null;

  const images = Array.isArray(product.images) ? product.images.map(resolveImageUrl) : [];

  return {
    id: product._id,
    name: product.name,
    description: product.description,
    price: product.price,
    condition: conditionToUi(product.condition),
    location: product.location,
    status: product.status,
    category: product.category?.name || "",
    categoryId: product.category?._id || product.category || "",
    categorySlug: product.category?.slug || "",
    image: images[0] || "https://images.unsplash.com/photo-1518770660439-4636190af475?w=600",
    images,
    seller: product.seller?.name || "BoardBridge Seller",
    sellerLocation: product.seller?.location || "",
    createdAt: product.createdAt,
  };
}
