import React, { createContext, useContext, useMemo, useState } from "react";

const CartContext = createContext(null);
const STORAGE_KEY = "agromart_cart";

function readCart() {
  const raw = localStorage.getItem(STORAGE_KEY) || "[]";
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function CartProvider({ children }) {
  const [items, setItems] = useState(readCart());

  const value = useMemo(() => {
    const persist = (next) => {
      setItems(next);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    };

    const addItem = (product, qty = 1) => {
      persist((prev) => {
        const next = [...prev];
        const existing = next.find((i) => i.productId === product._id);
        if (existing) existing.qty += qty;
        else
          next.push({
            productId: product._id,
            name: product.name,
            price: product.price,
            imageUrl: product.imageUrl,
            sellerId: product.sellerId,
            location: product.location,
            qty
          });
        return next;
      });
    };

    const removeItem = (productId) => persist(items.filter((i) => i.productId !== productId));

    const setQty = (productId, qty) => {
      const n = Number(qty);
      if (!Number.isFinite(n) || n < 1) return;
      persist(items.map((i) => (i.productId === productId ? { ...i, qty: n } : i)));
    };

    const clear = () => persist([]);

    const total = items.reduce((sum, i) => sum + i.price * i.qty, 0);
    const sellerIds = [...new Set(items.map((i) => i.sellerId).filter(Boolean))];
    const singleSeller = sellerIds.length <= 1;

    return { items, addItem, removeItem, setQty, clear, total, singleSeller, sellerIds };
  }, [items]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}

