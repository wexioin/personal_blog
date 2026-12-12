import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { isAuthor } from "@/lib/auth";
import { listCategories, listEditorFonts } from "@/lib/store";

export const metadata: Metadata = { title: "Write" };

export default async function WritePage() {
  if (process.env.GITHUB_PAGES === "1") {
    return (
      <div className="sheet">
        <h1 className="post-title">This copy is for reading.</h1>
        <p>Writing stays on your computer.</p>
      </div>
    );
  }
  if (!(await isAuthor())) redirect("/login");
  const { Editor } = await import("@/components/Editor");
  return (
    <div className="sheet">
      <Editor categories={listCategories()} fonts={listEditorFonts()} />
    </div>
  );
}
