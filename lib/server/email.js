import "server-only";

// Sends email through Resend (resend.com). Needs RESEND_API_KEY and EMAIL_FROM.
// For local testing without Resend, set EMAIL_LOG_LINKS=1 and the email is printed in the terminal instead.
export async function sendEmail({ to, subject, text, html }) {
  const key = process.env.RESEND_API_KEY;
  if (!key) {
    if (process.env.EMAIL_LOG_LINKS === "1" && !process.env.VERCEL) {
      console.log(`\n[email to ${to}] ${subject}\n${text}\n`);
      return true;
    }
    console.error("Email not sent: RESEND_API_KEY is not set.");
    return false;
  }
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from: process.env.EMAIL_FROM || "TeejayGifts <onboarding@resend.dev>", to: [to], subject, text, html }),
  }).catch(() => null);
  if (!res?.ok) console.error("Email not sent:", res?.status);
  return !!res?.ok;
}

// The site's own address for links in emails. Never taken from the request (a faked Host header
// could otherwise point a reset link at someone else's site).
export function siteUrl() {
  const u = process.env.APP_URL || (process.env.VERCEL_PROJECT_PRODUCTION_URL && `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`);
  if (u) return u.replace(/\/$/, "");
  if (process.env.NODE_ENV !== "production" || process.env.EMAIL_LOG_LINKS === "1") return "http://localhost:3000";
  throw new Error("APP_URL is not set");
}

export const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

// Simple, clean email layout in the brand colours
export function emailHtml({ title, body, button }) {
  return `<!doctype html><html><body style="margin:0;background:#f4f6ff;font-family:Arial,Helvetica,sans-serif;color:#0b1033">
<div style="max-width:480px;margin:0 auto;padding:32px 20px">
<p style="font-family:'Brush Script MT','Segoe Script',cursive;font-size:26px;margin:0 0 20px"><span style="color:#0b0d1a">Teejay</span><span style="color:#0423F4">Gifts</span></p>
<div style="background:#fff;border-radius:20px;padding:28px;border:1px solid #e3e7f5">
<h1 style="font-size:22px;margin:0 0 12px">${esc(title)}</h1>
${body.map((p) => `<p style="font-size:15px;line-height:1.6;margin:0 0 14px;color:#3a4060">${esc(p)}</p>`).join("")}
${button ? `<p style="margin:22px 0 8px"><a href="${esc(button.href)}" style="display:inline-block;background:#0423F4;color:#fff;text-decoration:none;font-weight:700;padding:14px 22px;border-radius:999px">${esc(button.label)}</a></p>` : ""}
</div></div></body></html>`;
}
