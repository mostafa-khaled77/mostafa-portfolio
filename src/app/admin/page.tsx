import type { Metadata } from "next";
import { isAdmin } from "@/lib/auth";
import { getContent } from "@/lib/content";
import { hasDb } from "@/lib/db";
import Login from "./Login";
import Editor from "./Editor";

export const metadata: Metadata = { title: "Admin", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function AdminPage() {
  if (!(await isAdmin())) return <Login />;
  return <Editor initial={await getContent()} canSave={hasDb} />;
}
