/**
 * POST /api/order
 *
 * Receives a checkout payload from the storefront, validates it, persists it to
 * Supabase `public.orders` when configured, and (when RESEND_API_KEY is set)
 * sends a confirmation email to the customer and a notification to the shop inbox.
 *
 * Runs as a Vercel serverless function (Node runtime).
 */

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function bad(res, status, error) {
  res.status(status).json({ ok: false, error });
}

function formatMoney(value) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(Number(value) || 0);
}

function renderEmail(order) {
  const rows = (order.lines || [])
    .map(
      (line) =>
        `<tr><td style="padding:6px 0">${line.productId} · US ${line.size} · ×${line.qty}</td><td align="right">${formatMoney(
          (line.price || 0) * line.qty,
        )}</td></tr>`,
    )
    .join("");

  return `<!doctype html><html><body style="font-family:Helvetica,Arial,sans-serif;color:#12110f;background:#f4f1ea;padding:24px">
    <div style="max-width:560px;margin:0 auto;background:#fff;padding:32px">
      <p style="letter-spacing:.18em;text-transform:uppercase;font-size:11px;color:#6a665e;margin:0 0 12px">SWAGSTEP</p>
      <h1 style="font-size:24px;margin:0 0 8px">Order ${order.id}</h1>
      <p style="color:#6a665e;margin:0 0 20px">Thanks, ${order.firstName}. We are packing your pair now.</p>
      <table style="width:100%;font-size:13px;border-collapse:collapse">${rows}
        <tr><td style="padding-top:12px;border-top:1px solid #e6e2d8">Total</td>
        <td align="right" style="padding-top:12px;border-top:1px solid #e6e2d8"><strong>${formatMoney(order.total)}</strong></td></tr>
      </table>
      <p style="font-size:12px;color:#6a665e;margin-top:24px">
        ${order.address}, ${order.city} ${order.zip}, ${order.country}<br/>
        ${order.shipping === "express" ? "Express · 1–2 business days" : "Standard · 3–5 business days"}
      </p>
    </div>
  </body></html>`;
}

async function persistToSupabase(order) {
  const supabaseUrl = (process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || "").trim().replace(/\/$/, "");
  const supabaseKey = (process.env.SUPABASE_ANON_KEY || process.env.VITE_SUPABASE_ANON_KEY || "").trim();
  if (!supabaseUrl || !supabaseKey) return false;

  try {
    const row = {
      customer_email: order.email,
      customer_name: `${order.firstName} ${order.lastName}`.trim(),
      items: (order.lines || []).map((line) => ({
        id: line.id,
        productId: line.productId,
        size: line.size,
        color: line.color,
        qty: line.qty,
      })),
      total_price: Math.round(Number(order.total) || 0),
      status: "new",
      customer_address: `${order.address}, ${order.city} ${order.zip}, ${order.country}`,
      customer_phone: order.phone || "",
    };

    const response = await fetch(`${supabaseUrl}/rest/v1/orders`, {
      method: "POST",
      headers: {
        apikey: supabaseKey,
        Authorization: `Bearer ${supabaseKey}`,
        "Content-Type": "application/json",
        Prefer: "return=minimal",
      },
      body: JSON.stringify(row),
    });
    return response.ok;
  } catch (err) {
    console.error("supabase insert failed", err);
    return false;
  }
}

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return bad(res, 405, "Method not allowed");
  }

  const order = typeof req.body === "string" ? safeParse(req.body) : req.body;
  if (!order || typeof order !== "object") return bad(res, 400, "Invalid JSON body");

  const required = ["email", "firstName", "lastName", "address", "city", "zip", "total"];
  for (const field of required) {
    if (!order[field]) return bad(res, 400, `Missing field: ${field}`);
  }
  if (!EMAIL_RE.test(String(order.email))) return bad(res, 400, "Invalid email");
  if (!Array.isArray(order.lines) || order.lines.length === 0) return bad(res, 400, "Empty cart");

  const id = String(order.id || `SW-${Date.now().toString(36).toUpperCase()}`);
  const savedToDb = await persistToSupabase({ ...order, id });

  const apiKey = process.env.RESEND_API_KEY;
  const to = process.env.SHOP_INBOX;
  const from = process.env.MAIL_FROM || "SWAGSTEP <orders@swagstep.shop>";

  if (apiKey) {
    const payload = {
      from,
      to: [order.email],
      subject: `SWAGSTEP — order ${id}`,
      html: renderEmail({ ...order, id }),
    };

    try {
      await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { authorization: `Bearer ${apiKey}`, "content-type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (to) {
        await fetch("https://api.resend.com/emails", {
          method: "POST",
          headers: { authorization: `Bearer ${apiKey}`, "content-type": "application/json" },
          body: JSON.stringify({ ...payload, to: [to], subject: `New order ${id}` }),
        });
      }
    } catch (error) {
      // The order is still accepted; email is best effort.
      console.error("resend failed", error);
    }
  } else {
    console.log("order received (no RESEND_API_KEY configured)", id, order.email, { savedToDb });
  }

  return res.status(200).json({ ok: true, id, savedToDb });
}

function safeParse(value) {
  try {
    return JSON.parse(value);
  } catch {
    return null;
  }
}
