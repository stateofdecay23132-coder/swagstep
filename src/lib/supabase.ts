import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { Order } from "../types";

const supabaseUrl = (import.meta.env.VITE_SUPABASE_URL ?? "").trim();
const supabaseAnonKey = (import.meta.env.VITE_SUPABASE_ANON_KEY ?? "").trim();

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null;

/**
 * Persist an order directly into `public.orders` in Supabase.
 * Schema matches the existing table:
 * customer_email, customer_name, items (jsonb), total_price (bigint),
 * status (text), customer_address (text), customer_phone (text).
 */
export async function saveOrderToSupabase(
  order: Order,
): Promise<{ ok: boolean; dbId?: number; error?: string }> {
  if (!supabase) {
    return { ok: false, error: "Supabase is not configured" };
  }

  try {
    const payload = {
      customer_email: order.email,
      customer_name: `${order.firstName} ${order.lastName}`.trim(),
      items: order.lines.map((line) => ({
        id: line.id,
        productId: line.productId,
        size: line.size,
        color: line.color,
        qty: line.qty,
      })),
      total_price: Math.round(order.total),
      status: "new",
      customer_address: `${order.address}, ${order.city} ${order.zip}, ${order.country}`,
      customer_phone: order.phone || "",
    };

    const { data, error } = await supabase
      .from("orders")
      .insert(payload)
      .select("id")
      .single();

    if (error) {
      return { ok: false, error: error.message };
    }

    return { ok: true, dbId: typeof data?.id === "number" ? data.id : undefined };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : "Unknown error" };
  }
}
