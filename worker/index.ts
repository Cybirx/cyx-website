// The only part of the site that runs on a server. It saves each service request, then emails it to us.

import type { D1Database, ExecutionContext, RateLimit, SendEmail } from "@cloudflare/workers-types";
import { contact } from "../src/data/site";
import ar from "../src/i18n/ar";
import en from "../src/i18n/en";
import { answer, asText, clientName, describeRequest, maxLength, type TextField } from "../src/request";

interface Env {
  DB: D1Database;
  EMAIL: SendEmail;
  LIMITER: RateLimit;
  /** Where requests go. Without it, the address on the site. */
  REQUEST_INBOX?: string;
}

/** A row of the "requests" table. */
interface SavedRequest {
  id: number;
  lang: string;
  name: string;
  email: string;
  details: string;
}

const sender = { name: "Cybirx", email: "requests@cybirx.com" };
const required: TextField[] = ["first", "last", "email", "phone", "message"];

const isComplete = (data: FormData) =>
  required.every((field) => answer(data, field)) &&
  (Object.keys(maxLength) as TextField[]).every((field) => answer(data, field).length <= maxLength[field]) &&
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(answer(data, "email"));

const escape = (text: string) =>
  text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");

/** The email is in the language of the form the client filled in. */
async function sendRequest({ id, lang, name, email, details }: SavedRequest, env: Env) {
  const arabic = lang === "ar";
  const { order } = arabic ? ar : en;
  const rows: Record<string, string> = JSON.parse(details);
  const title = `${order.subject} ${name}`.replace(/\s+/g, " ");
  const side = arabic ? "right" : "left";
  const cell = `padding:12px 0;border-top:1px solid #dfe1e8;text-align:${side};vertical-align:top`;

  await env.EMAIL.send({
    from: sender,
    to: env.REQUEST_INBOX || contact.email,
    replyTo: email,
    subject: `${title}: ${rows[order.package]}`,
    text: `${asText(rows)}\n\n${order.replyNote}`,
    html: `<!doctype html>
<html lang="${lang}" dir="${arabic ? "rtl" : "ltr"}">
<body style="margin:0;padding:24px;background:#fff;color:#04070c;font:16px/1.6 system-ui,'Segoe UI',Arial,sans-serif">
<div style="max-width:620px;margin:0 auto">
<h1 style="margin:0 0 20px;font-size:22px;line-height:1.3;font-weight:600">${escape(title)}</h1>
<table style="width:100%;border-collapse:collapse">
${Object.entries(rows)
  .map(
    ([label, value]) =>
      `<tr><th style="${cell};width:34%;padding-${arabic ? "left" : "right"}:16px;color:#6b6f7b;font-weight:400">${escape(label)}</th><td dir="auto" style="${cell};white-space:pre-wrap">${escape(value)}</td></tr>`,
  )
  .join("\n")}
</table>
<p style="margin:20px 0 0;color:#6b6f7b">${order.replyNote}</p>
</div>
</body>
</html>`,
  });
  await env.DB.prepare("UPDATE requests SET emailed_at = CURRENT_TIMESTAMP WHERE id = ?").bind(id).run();
}

export default {
  async fetch(request: Request, env: Env, ctx: ExecutionContext) {
    const url = new URL(request.url);
    if (url.pathname !== "/api/requests") return new Response("Not found", { status: 404 });
    if (request.method !== "POST") return new Response("Method not allowed", { status: 405, headers: { Allow: "POST" } });
    if (request.headers.get("Origin") !== url.origin) return new Response("Forbidden", { status: 403 });

    const { success } = await env.LIMITER.limit({ key: request.headers.get("CF-Connecting-IP") ?? "" });
    if (!success) return new Response("Too many requests", { status: 429 });

    const data = await request.formData().catch(() => null);
    // People never see the "fax" field. Only programs that fill in every field do.
    if (!data || data.get("fax") || !isComplete(data)) return new Response("Bad request", { status: 400 });

    const lang = data.get("lang") === "ar" ? "ar" : "en";
    const words = lang === "ar" ? ar : en;
    const saved = await env.DB.prepare(
      "INSERT INTO requests (lang, name, email, details) VALUES (?, ?, ?, ?) RETURNING id, lang, name, email, details",
    )
      .bind(lang, clientName(data), answer(data, "email"), JSON.stringify(describeRequest(data, words)))
      .first<SavedRequest>();

    // The client doesn't wait for the email. If it fails, scheduled() sends it later.
    ctx.waitUntil(sendRequest(saved!, env));
    return new Response(words.order.done);
  },

  async scheduled(_event: unknown, env: Env) {
    const { results } = await env.DB.prepare(
      "SELECT id, lang, name, email, details FROM requests WHERE emailed_at IS NULL AND created_at < datetime('now', '-5 minutes') ORDER BY id LIMIT 20",
    ).all<SavedRequest>();
    for (const saved of results) {
      await sendRequest(saved, env).catch((error) => console.error(`Request ${saved.id} was not emailed`, error));
    }
  },
};
