import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { isAdmin } from "@/lib/auth";
import { hasDb } from "@/lib/db";
import { listMessages, type Msg } from "@/lib/messages";
import Inbox from "./Inbox";

export const metadata: Metadata = { title: "Inbox", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function MessagesPage() {
  if (!(await isAdmin())) redirect("/admin");
  let items: Msg[] = [];
  let error = "";
  if (!hasDb) error = "MONGODB_URI is not set, so there is no inbox yet.";
  else {
    try {
      items = await listMessages();
    } catch {
      error = "Could not load messages from the database.";
    }
  }
  return <Inbox initial={items} error={error} />;
}
