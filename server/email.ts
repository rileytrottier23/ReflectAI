/**
 * Minimal transactional email via Resend's HTTP API.
 * Requires RESEND_API_KEY and EMAIL_FROM (e.g. "ReflectAI <hello@reflectai.net>").
 * Without them, production refuses to send (so sign-in links never end up in
 * logs); in local dev the email is logged instead so sign-in still works.
 */
export async function sendEmail({
  to,
  subject,
  text,
  replyTo,
}: {
  to: string;
  subject: string;
  text: string;
  replyTo?: string;
}): Promise<void> {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM;

  if (!apiKey || !from) {
    if (process.env.NODE_ENV === "production") {
      console.error(`[email] RESEND_API_KEY/EMAIL_FROM not set; could not send "${subject}"`);
      throw new Error("Email is not configured");
    }
    console.warn(`[email] RESEND_API_KEY/EMAIL_FROM not set; not sending "${subject}" to ${to}:\n${text}`);
    return;
  }

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ from, to, subject, text, ...(replyTo ? { reply_to: replyTo } : {}) }),
  });

  if (!res.ok) {
    // No recipient address or response body: both can carry the user's email.
    console.error(`[email] Resend rejected "${subject}": ${res.status}`);
    throw new Error("Failed to send email");
  }
}
