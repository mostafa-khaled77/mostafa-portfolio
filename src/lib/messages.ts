import mongoose, { Schema } from "mongoose";
import { createHash } from "node:crypto";
import { connect } from "./db";

export type Msg = {
  id: string;
  name: string;
  email: string;
  message: string;
  read: boolean;
  createdAt: string;
};

const MessageModel =
  (mongoose.models.Message as mongoose.Model<{
    name: string;
    email: string;
    message: string;
    ipHash: string;
    read: boolean;
    createdAt: Date;
  }>) ||
  mongoose.model(
    "Message",
    new Schema(
      {
        name: String,
        email: String,
        message: String,
        ipHash: { type: String, index: true },
        read: { type: Boolean, default: false },
      },
      { timestamps: { createdAt: true, updatedAt: false } },
    ),
  );

export const hashIp = (ip: string) =>
  createHash("sha256")
    .update("contact:" + ip)
    .digest("hex")
    .slice(0, 32);

export async function recentCount(ipHash: string) {
  await connect();
  return MessageModel.countDocuments({
    ipHash,
    createdAt: { $gte: new Date(Date.now() - 3600_000) },
  });
}

export async function saveMessage(m: {
  name: string;
  email: string;
  message: string;
  ipHash: string;
}) {
  await connect();
  await MessageModel.create(m);
}

export async function listMessages(): Promise<Msg[]> {
  await connect();
  const docs = await MessageModel.find({})
    .sort({ createdAt: -1 })
    .limit(300)
    .lean();
  return docs.map((d) => ({
    id: String(d._id),
    name: d.name,
    email: d.email,
    message: d.message,
    read: d.read,
    createdAt: new Date(d.createdAt).toISOString(),
  }));
}

export async function setRead(id: string, read: boolean) {
  await connect();
  if (!mongoose.isValidObjectId(id)) return;
  await MessageModel.updateOne({ _id: id }, { read });
}

export async function removeMessage(id: string) {
  await connect();
  if (!mongoose.isValidObjectId(id)) return;
  await MessageModel.deleteOne({ _id: id });
}

const ENTITIES: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
};
const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ENTITIES[c] ?? c);

function alertHtml(name: string, email: string, body: string) {
  const box =
    "padding:14px 16px;background:#f7f7fb;border-left:3px solid #8b5cf6;border-radius:8px;font-size:15px;line-height:1.65;color:#2a2a38;white-space:pre-wrap";
  const label =
    "margin:0 0 2px;font-size:12px;letter-spacing:.08em;text-transform:uppercase;color:#8b8ba3";
  return `<div style="margin:0;padding:24px;background:#f4f4f8;font-family:-apple-system,'Segoe UI',Roboto,sans-serif"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;margin:0 auto;background:#fff;border:1px solid #e6e6ee;border-radius:14px;overflow:hidden"><tr><td style="background:#8b5cf6;padding:20px 24px;color:#fff;font-size:15px;font-weight:600">New message from your portfolio</td></tr><tr><td style="padding:24px"><p style="${label}">From</p><p style="margin:0 0 18px;font-size:16px;font-weight:600;color:#1a1a24">${name} &lt;${email}&gt;</p><p style="${label}">Message</p><div style="${box}">${body}</div><p style="margin:22px 0 0"><a href="mailto:${email}" style="display:inline-block;background:#8b5cf6;color:#fff;text-decoration:none;padding:11px 22px;border-radius:9px;font-size:14px;font-weight:600">Reply to ${name}</a></p></td></tr><tr><td style="padding:14px 24px;background:#fafafd;border-top:1px solid #eeeef4;font-size:12px;color:#8b8ba3">Sent from mostafakhalid.vercel.app</td></tr></table></div>`;
}

export async function notifyByEmail(m: {
  name: string;
  email: string;
  message: string;
}) {
  const key = process.env.RESEND_API_KEY,
    to = process.env.CONTACT_TO_EMAIL,
    from = process.env.CONTACT_FROM;
  if (!key || !to || !from) return;
  try {
    await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${key}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to,
        reply_to: m.email,
        subject: `New message from ${m.name.slice(0, 80)}`,
        text: `${m.message}\n\n${m.name} <${m.email}>`,
        html: alertHtml(esc(m.name.slice(0, 80)), esc(m.email), esc(m.message)),
      }),
      signal: AbortSignal.timeout(6000),
    });
  } catch (e) {
    console.error("email alert failed (message is still saved)", e);
  }
}