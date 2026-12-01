import type { Order } from "../types";
import { readStorage, writeStorage } from "./storage";

const KEY = "lastOrder";

export function saveOrder(order: Order): void {
  writeStorage(KEY, order);
}

export function loadOrder(id: string): Order | null {
  const order = readStorage<Order | null>(KEY, null);
  if (order && order.id === id) return order;
  return null;
}

export async function submitOrder(order: Order): Promise<{ ok: boolean; id: string }> {
  try {
    const response = await fetch("/api/order", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(order),
    });
    if (!response.ok) return { ok: false, id: order.id };
    const data = (await response.json()) as { id?: string };
    return { ok: true, id: data.id ?? order.id };
  } catch {
    return { ok: false, id: order.id };
  }
}
