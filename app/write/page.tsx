import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Editor } from "@/components/Editor";
import { isAuthor } from "@/lib/auth";
import { listCategories, listEditorFonts } from "@/lib/store";

export const metadata: Metadata = { title: "Write" };

export default async function WritePage() {
  if (!(await isAuthor())) redirect("/login");
  return (
    <div className="sheet">
      <Editor categories={listCategories()} fonts={listEditorFonts()} />
    </div>
  );
}
