import { useState, useEffect, useCallback } from "react";
import { CartContext } from "./CartContext";
import { cartApi } from "../api/cartApi";
import { useAuth } from "./useAuth";
import { resolveImageUrl } from "../utils/format";

// ==========================================
// Normalize the backend cart (items[].product
// populated + items[].quantity/price) into the
// flat shape the existing UI components expect:
// { id, name, price, quantity, image, status }
// ==========================================

function normalizeCart(rawCart) {
  if (!rawCart || !Array.isArray(rawCart.items)) return [];

  return rawCart.items
    .filter((item) => item.product) // guard against deleted products
    .map((item) => ({
      id: item.product._id,
      name: item.product.name,
      price: item.price,
      quantity: item.quantity,
      image: resolveImageUrl(
        item.product.images && item.product.images.length > 0 ? item.product.images[0] : ""
      ),
      status: item.product.status,
    }));
}

export function CartProvider({ children }) {
  const { user } = useAuth();
  const [cart, setCart] = useState([]);
  const [loading, setLoading] = useState(false);

  // ==========================================
  // BACKEND IS THE SOURCE OF TRUTH.
  // Fetch (or re-fetch) whenever the logged-in
  // user changes.
  // ==========================================

  const refreshCart = useCallback(async () => {
    if (!user) {
      setCart([]);
      return;
    }

    setLoading(true);
    try {
      const res = await cartApi.get();
      setCart(normalizeCart(res.data));
    } catch {
      setCart([]);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    refreshCart();
  }, [refreshCart]);

  // ==========================================
  // ADD ITEM
  // Accepts a product object with an `id` or
  // `_id` field (both used across the app).
  // ==========================================

  const addToCart = async (product) => {
    const productId = product.id || product._id;
    const res = await cartApi.addItem(productId, 1);
    setCart(normalizeCart(res.data));
  };

  const removeFromCart = async (productId) => {
    const res = await cartApi.removeItem(productId);
    setCart(normalizeCart(res.data));
  };

  const increaseQuantity = async (productId) => {
    const res = await cartApi.increase(productId);
    setCart(normalizeCart(res.data));
  };

  const decreaseQuantity = async (productId) => {
    const res = await cartApi.decrease(productId);
    setCart(normalizeCart(res.data));
  };

  const clearCart = async () => {
    const res = await cartApi.clear();
    setCart(normalizeCart(res.data));
  };

  return (
    <CartContext.Provider
      value={{
        cart,
        loading,
        addToCart,
        removeFromCart,
        increaseQuantity,
        decreaseQuantity,
        clearCart,
        refreshCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}
