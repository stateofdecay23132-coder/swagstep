/**
 * POST /api/contact
 *
 * Validates customer inquiries from the /contact page and optionally dispatches
 * notification emails via Resend when RESEND_API_KEY and SHOP_INBOX are configured.
 */

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function bad(res, status, error) {
  res.status(status).json({ ok: false, error });
}

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return bad(res, 405, "Method not allowed");
  }

  const body = typeof req.body === "string" ? safeParse(req.body) : req.body;
  if (!body || typeof body !== "object") return bad(res, 400, "Invalid JSON body");

  const name = String(body.name || "").trim();
  const email = String(body.email || "").trim();
  const subject = String(body.subject || "general").trim();
  const message = String(body.message || "").trim();

  if (!name || !email || !message) {
    return bad(res, 400, "Missing required fields: name, email, message");
  }
  if (!EMAIL_RE.test(email)) {
    return bad(res, 400, "Invalid email");
  }

  const id = `MSG-${Date.now().toString(36).toUpperCase()}`;
  const apiKey = process.env.RESEND_API_KEY;
  const to = process.env.SHOP_INBOX;
  const from = process.env.MAIL_FROM || "SWAGSTEP <orders@swagstep.shop>";

  if (apiKey && to) {
    try {
      await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { authorization: `Bearer ${apiKey}`, "content-type": "application/json" },
        body: JSON.stringify({
          from,
          to: [to],
          reply_to: email,
          subject: `[SWAGSTEP Contact · ${subject}] ${name} (${id})`,
          text: `From: ${name} <${email}>\nTopic: ${subject}\nTicket: ${id}\n\n${message}`,
        }),
      });
    } catch (error) {
      console.error("contact resend failed", error);
    }
  } else {
    console.log("contact inquiry received", { id, subject, email });
  }

  return res.status(200).json({ ok: true, id });
}

function safeParse(value) {
  try {
    return JSON.parse(value);
  } catch {
    return null;
  }
}
