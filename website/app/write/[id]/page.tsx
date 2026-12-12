import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { isAuthor } from "@/lib/auth";
import { getPost, listCategories, listEditorFonts } from "@/lib/store";

export const metadata: Metadata = { title: "Edit" };

export function generateStaticParams() {
  return [];
}

export default async function EditPage({ params }: { params: Promise<{ id: string }> }) {
  if (process.env.GITHUB_PAGES === "1") {
    return (
      <div className="sheet">
        <h1 className="post-title">This copy is for reading.</h1>
        <p>Editing stays on your computer.</p>
      </div>
    );
  }
  if (!(await isAuthor())) redirect("/login");
  const { id } = await params;
  const post = getPost(id);
  if (!post) notFound();
  const { Editor } = await import("@/components/Editor");
  return (
    <div className="sheet">
      <Editor categories={listCategories()} fonts={listEditorFonts()} post={post} />
    </div>
  );
}
