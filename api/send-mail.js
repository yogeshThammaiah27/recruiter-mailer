// POST /api/send-mail
// Runs as a Vercel serverless function in production, and inside the Vite dev
// server locally (see vite.config.js). Each user sends from their own Gmail
// using a Gmail App Password, which is used for this request only and never stored.

import nodemailer from "nodemailer";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MAX_RECIPIENTS = 50;
const MAX_ATTACHMENT_BYTES = 3 * 1024 * 1024;

class HttpError extends Error {
  constructor(message, status = 400) {
    super(message);
    this.status = status;
  }
}

function cleanList(value) {
  if (typeof value === "string") value = [value];
  if (!Array.isArray(value)) return [];
  return value.map((v) => String(v).trim()).filter(Boolean);
}

export async function sendMail(data) {
  if (!data || typeof data !== "object") throw new HttpError("Body must be a JSON object.");

  const senderEmail = String(data.senderEmail || "").trim();
  const appPassword = String(data.appPassword || "").replace(/\s+/g, "");
  const senderName = String(data.senderName || "").trim().slice(0, 100);
  if (!EMAIL_RE.test(senderEmail)) throw new HttpError("Enter your Gmail address.");
  if (!appPassword) throw new HttpError("Enter your Gmail App Password.");

  const recipients = cleanList(data.recipients);
  const cc = cleanList(data.cc);
  if (!recipients.length) throw new HttpError("Add at least one recruiter email.");
  if (recipients.length + cc.length > MAX_RECIPIENTS)
    throw new HttpError(`Too many recipients (max ${MAX_RECIPIENTS} per send).`);
  const bad = [...recipients, ...cc].filter((e) => !EMAIL_RE.test(e));
  if (bad.length) throw new HttpError(`Invalid email(s): ${bad.join(", ")}`);

  const subject = String(data.subject || "").trim();
  const html = String(data.bodyHtml || "");
  if (!subject) throw new HttpError("Subject is empty.");
  if (!html.trim()) throw new HttpError("Body is empty.");

  const attachments = [];
  if (data.attachment) {
    const content = Buffer.from(String(data.attachment.contentBase64 || ""), "base64");
    if (!content.length) throw new HttpError("Attachment is empty or not valid base64.");
    if (content.length > MAX_ATTACHMENT_BYTES) throw new HttpError("Attachment too large (max 3 MB).");
    const filename = String(data.attachment.filename || "resume.pdf").split(/[\\/]/).pop();
    attachments.push({ filename, content, contentType: "application/pdf" });
  }

  const transporter = nodemailer.createTransport({
    host: "smtp.gmail.com",
    port: 465,
    secure: true,
    auth: { user: senderEmail, pass: appPassword },
  });

  try {
    await transporter.verify();
  } catch (e) {
    transporter.close();
    if (e && (e.code === "EAUTH" || e.responseCode === 535))
      throw new HttpError("Gmail rejected the login. Check your Gmail address and App Password.", 401);
    throw new HttpError(`Could not connect to Gmail: ${e?.message || e}`, 502);
  }

  const batches = data.sendSeparately === false ? [recipients] : recipients.map((r) => [r]);
  const results = [];
  try {
    for (const to of batches) {
      try {
        await transporter.sendMail({
          from: senderName ? { name: senderName, address: senderEmail } : senderEmail,
          to,
          cc: cc.length ? cc : undefined,
          subject,
          html,
          text: "Please view this email in an HTML-capable mail client.",
          attachments,
        });
        results.push({ to, ok: true });
      } catch (e) {
        results.push({ to, ok: false, error: e?.message || String(e) }); // keep going
      }
    }
  } finally {
    transporter.close();
  }

  return { sent: results.filter((r) => r.ok).length, total: results.length, results };
}

// Vercel handler
export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "Use POST." });
  try {
    const body = typeof req.body === "string" ? JSON.parse(req.body) : req.body;
    res.status(200).json(await sendMail(body));
  } catch (e) {
    res.status(e instanceof HttpError ? e.status : 500).json({
      error: e instanceof HttpError ? e.message : `Unexpected error: ${e?.message || e}`,
    });
  }
}
