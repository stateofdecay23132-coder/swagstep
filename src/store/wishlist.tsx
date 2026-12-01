import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { readStorage, writeStorage } from "../lib/storage";
import { byId } from "../data/products";
import type { Product } from "../types";

interface WishlistContextValue {
  ids: string[];
  items: Product[];
  has: (id: string) => boolean;
  toggle: (id: string) => boolean;
  remove: (id: string) => void;
  count: number;
}

const WishlistContext = createContext<WishlistContextValue | null>(null);

export function WishlistProvider({ children }: { children: ReactNode }) {
  const [ids, setIds] = useState<string[]>(() => readStorage<string[]>("wishlist", []));

  useEffect(() => {
    writeStorage("wishlist", ids);
  }, [ids]);

  const has = useCallback((id: string) => ids.includes(id), [ids]);

  const toggle = useCallback((id: string) => {
    let added = false;
    setIds((prev) => {
      if (prev.includes(id)) {
        added = false;
        return prev.filter((item) => item !== id);
      }
      added = true;
      return [id, ...prev];
    });
    return added;
  }, []);

  const remove = useCallback((id: string) => setIds((prev) => prev.filter((item) => item !== id)), []);

  const items = useMemo(
    () => ids.map((id) => byId(id)).filter((product): product is Product => Boolean(product)),
    [ids],
  );

  const value: WishlistContextValue = { ids, items, has, toggle, remove, count: ids.length };

  return <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>;
}

export function useWishlist(): WishlistContextValue {
  const ctx = useContext(WishlistContext);
  if (!ctx) throw new Error("useWishlist must be used inside WishlistProvider");
  return ctx;
}
