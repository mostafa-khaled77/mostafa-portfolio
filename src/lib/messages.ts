import mongoose, { Schema } from "mongoose";
import { createHash } from "node:crypto";
import { connect } from "./db";

export type Msg = { id: string; name: string; email: string; message: string; read: boolean; createdAt: string };

const MessageModel =
  (mongoose.models.Message as mongoose.Model<{ name: string; email: string; message: string; ipHash: string; read: boolean; createdAt: Date }>) ||
  mongoose.model(
    "Message",
    new Schema({ name: String, email: String, message: String, ipHash: { type: String, index: true }, read: { type: Boolean, default: false } }, { timestamps: { createdAt: true, updatedAt: false } }),
  );

export const hashIp = (ip: string) => createHash("sha256").update("contact:" + ip).digest("hex").slice(0, 32);

/** Durable limit: max 5 messages per IP per hour (survives serverless restarts). */
export async function recentCount(ipHash: string) {
  await connect();
  return MessageModel.countDocuments({ ipHash, createdAt: { $gte: new Date(Date.now() - 3600_000) } });
}

export async function saveMessage(m: { name: string; email: string; message: string; ipHash: string }) {
  await connect();
  await MessageModel.create(m);
}

export async function listMessages(): Promise<Msg[]> {
  await connect();
  const docs = await MessageModel.find({}).sort({ createdAt: -1 }).limit(300).lean();
  return docs.map((d) => ({ id: String(d._id), name: d.name, email: d.email, message: d.message, read: d.read, createdAt: new Date(d.createdAt).toISOString() }));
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

/** Optional email alert through Resend's HTTP API (no extra dependency). Does nothing unless all 3 env vars are set. */
export async function notifyByEmail(m: { name: string; email: string; message: string }) {
  const key = process.env.RESEND_API_KEY, to = process.env.CONTACT_TO_EMAIL, from = process.env.CONTACT_FROM;
  if (!key || !to || !from) return;
  try {
    await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from, to, reply_to: m.email, subject: `Portfolio message from ${m.name.slice(0, 80)}`, text: `${m.message}\n\n${m.name} <${m.email}>` }),
      signal: AbortSignal.timeout(6000),
    });
  } catch (e) {
    console.error("email alert failed (message is still saved)", e);
  }
}
