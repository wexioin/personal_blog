import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { Editor } from "@/components/Editor";
import { isAuthor } from "@/lib/auth";
import { getPost, listCategories, listEditorFonts } from "@/lib/store";

export const metadata: Metadata = { title: "Edit" };

export default async function EditPage({ params }: { params: Promise<{ id: string }> }) {
  if (!(await isAuthor())) redirect("/login");
  const { id } = await params;
  const post = getPost(id);
  if (!post) notFound();
  return (
    <div className="sheet">
      <Editor categories={listCategories()} fonts={listEditorFonts()} post={post} />
    </div>
  );
}
