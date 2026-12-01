import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { CartLine, Product } from "../types";
import { byId } from "../data/products";
import { readStorage, writeStorage } from "../lib/storage";

export const PROMO_CODES: Record<string, number> = { SWAG10: 0.1 };
export const FREE_SHIPPING_FROM = 150;
export const FLAT_SHIPPING = 12;
export const EXPRESS_SHIPPING = 18;

interface StoredCart {
  lines: CartLine[];
  promo: string | null;
}

interface CartContextValue {
  lines: CartLine[];
  detailed: Array<{ line: CartLine; product: Product }>;
  count: number;
  subtotal: number;
  discount: number;
  shipping: number;
  total: number;
  promo: string | null;
  add: (product: Product, size: number, color: string, qty?: number) => void;
  setQty: (id: string, qty: number) => void;
  remove: (id: string) => void;
  clear: () => void;
  applyPromo: (code: string) => boolean;
  clearPromo: () => void;
  shippingFor: (method: "standard" | "express") => number;
  totalFor: (method: "standard" | "express") => number;
}

const CartContext = createContext<CartContextValue | null>(null);

const lineId = (productId: string, size: number, color: string) => `${productId}::${size}::${color}`;

export function CartProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<StoredCart>(() =>
    readStorage<StoredCart>("cart", { lines: [], promo: null }),
  );

  useEffect(() => {
    writeStorage("cart", state);
  }, [state]);

  const add = useCallback((product: Product, size: number, color: string, qty = 1) => {
    setState((prev) => {
      const id = lineId(product.id, size, color);
      const existing = prev.lines.find((line) => line.id === id);
      const lines = existing
        ? prev.lines.map((line) => (line.id === id ? { ...line, qty: Math.min(9, line.qty + qty) } : line))
        : [...prev.lines, { id, productId: product.id, size, color, qty }];
      return { ...prev, lines };
    });
  }, []);

  const setQty = useCallback((id: string, qty: number) => {
    setState((prev) => {
      if (qty <= 0) return { ...prev, lines: prev.lines.filter((line) => line.id !== id) };
      return {
        ...prev,
        lines: prev.lines.map((line) => (line.id === id ? { ...line, qty: Math.min(9, qty) } : line)),
      };
    });
  }, []);

  const remove = useCallback((id: string) => {
    setState((prev) => ({ ...prev, lines: prev.lines.filter((line) => line.id !== id) }));
  }, []);

  const clear = useCallback(() => setState({ lines: [], promo: null }), []);

  const applyPromo = useCallback((code: string) => {
    const normalized = code.trim().toUpperCase();
    if (!(normalized in PROMO_CODES)) return false;
    setState((prev) => ({ ...prev, promo: normalized }));
    return true;
  }, []);

  const clearPromo = useCallback(() => setState((prev) => ({ ...prev, promo: null })), []);

  const detailed = useMemo(
    () =>
      state.lines
        .map((line) => ({ line, product: byId(line.productId) }))
        .filter((entry): entry is { line: CartLine; product: Product } => Boolean(entry.product)),
    [state.lines],
  );

  const subtotal = useMemo(
    () => detailed.reduce((sum, { line, product }) => sum + product.price * line.qty, 0),
    [detailed],
  );

  const discount = useMemo(
    () => (state.promo && PROMO_CODES[state.promo] ? Math.round(subtotal * PROMO_CODES[state.promo]) : 0),
    [state.promo, subtotal],
  );

  const count = useMemo(() => detailed.reduce((sum, { line }) => sum + line.qty, 0), [detailed]);

  const shippingFor = useCallback(
    (method: "standard" | "express") => {
      if (subtotal === 0) return 0;
      if (method === "express") return EXPRESS_SHIPPING;
      return subtotal >= FREE_SHIPPING_FROM ? 0 : FLAT_SHIPPING;
    },
    [subtotal],
  );

  const shipping = shippingFor("standard");
  const total = Math.max(0, subtotal - discount + shipping);

  const value: CartContextValue = {
    lines: state.lines,
    detailed,
    count,
    subtotal,
    discount,
    shipping,
    total,
    promo: state.promo,
    add,
    setQty,
    remove,
    clear,
    applyPromo,
    clearPromo,
    shippingFor,
    totalFor: (method) => Math.max(0, subtotal - discount + shippingFor(method)),
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside CartProvider");
  return ctx;
}
