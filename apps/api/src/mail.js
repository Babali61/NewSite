import { appendFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const outbox = join(dirname(fileURLToPath(import.meta.url)), "..", "data", "outbox.log");

/**
 * Enregistre le message pour l’auteur et l’envoie par e-mail si Resend est configuré
 * (`RESEND_API_KEY` et `MAIL_FROM`). Sans clé, le message reste dans l’espace de l’éditeur.
 */
export async function deliverContactEmail({ to, siteName, name, email, body }) {
  const subject = `Message de ${name} — ${siteName}`;
  const text = `${name} <${email}>\n\n${body}`;
  mkdirSync(dirname(outbox), { recursive: true });
  appendFileSync(outbox, `${JSON.stringify({ to, subject, text, at: new Date().toISOString() })}\n`);

  const key = process.env.RESEND_API_KEY;
  const from = process.env.MAIL_FROM;
  if (!key || !from || !to) return false;

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from,
      to: [to],
      reply_to: email,
      subject,
      text,
    }),
  });
  return response.ok;
}
