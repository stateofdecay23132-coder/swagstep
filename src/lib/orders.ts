import type { Order } from "../types";
import { readStorage, writeStorage } from "./storage";
import { isSupabaseConfigured, saveOrderToSupabase } from "./supabase";

const KEY = "lastOrder";

export function saveOrder(order: Order): void {
  writeStorage(KEY, order);
}

export function loadOrder(id: string): Order | null {
  const order = readStorage<Order | null>(KEY, null);
  if (order && order.id === id) return order;
  return null;
}

export async function submitOrder(order: Order): Promise<{ ok: boolean; id: string; savedToDb?: boolean }> {
  let apiOk = false;
  let apiSavedToDb = false;
  let resolvedId = order.id;

  try {
    const response = await fetch("/api/order", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(order),
    });
    if (response.ok) {
      const data = (await response.json()) as { id?: string; savedToDb?: boolean };
      apiOk = true;
      apiSavedToDb = Boolean(data.savedToDb);
      resolvedId = data.id ?? order.id;
    }
  } catch {
    // Local vite preview / static mode has no /api/order handler
  }

  if (!apiSavedToDb && isSupabaseConfigured) {
    const dbRes = await saveOrderToSupabase(order);
    return { ok: apiOk || dbRes.ok, id: resolvedId, savedToDb: dbRes.ok };
  }

  return { ok: apiOk, id: resolvedId, savedToDb: apiSavedToDb };
}
