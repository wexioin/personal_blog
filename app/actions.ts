"use server";

import { randomUUID } from "crypto";
import { redirect } from "next/navigation";
import { clearAuthorCookie, isAuthor, passwordsMatch, setAuthorCookie } from "@/lib/auth";
import { hasSubstance, sanitizePostHtml } from "@/lib/sanitize";
import { getPost, listEditorFonts, updateDatabase } from "@/lib/store";

const DEFAULT_TITLE_FONT = "Pangolin";

function cleanCategory(value: string) {
  return value.trim().replace(/\s+/g, " ");
}

export async function login(formData: FormData) {
  const expected = process.env.BLOG_PASSWORD;
  if (!expected || !process.env.SESSION_SECRET) {
    redirect("/login?error=config");
  }
  const password = String(formData.get("password") || "");
  if (!passwordsMatch(password, expected)) {
    redirect("/login?error=1");
  }
  const saved = await setAuthorCookie();
  if (!saved) redirect("/login?error=config");
  redirect("/");
}

export async function logout() {
  await clearAuthorCookie();
  redirect("/");
}

export async function addFont(name: string): Promise<{ error: string } | { fonts: string[] }> {
  if (!(await isAuthor())) redirect("/login");
  const cleaned = name.trim().replace(/\s+/g, " ");
  if (!/^[A-Za-z][A-Za-z0-9 -]{0,40}$/.test(cleaned)) {
    return { error: "Use a Google Font name, like Patrick Hand." };
  }
  const existing = listEditorFonts();
  if (existing.some((font) => font.toLowerCase() === cleaned.toLowerCase())) {
    return { fonts: existing };
  }
  updateDatabase((db) => {
    db.fonts.push(cleaned);
  });
  return { fonts: listEditorFonts() };
}

export async function savePost(input: {
  id?: string;
  title: string;
  titleFont?: string;
  content: string;
  category: string;
  newCategory?: string;
  isPrivate: boolean;
  pinned: boolean;
  draft: boolean;
}): Promise<{ error: string } | void> {
  if (!(await isAuthor())) redirect("/login");

  const title = input.title.trim().replace(/\s+/g, " ");
  if (!title) return { error: "Add a title." };
  if (title.length > 180) return { error: "That title is too long." };
  const allowedFonts = new Set(listEditorFonts());
  const titleFont = input.titleFont && allowedFonts.has(input.titleFont) ? input.titleFont : DEFAULT_TITLE_FONT;

  const category = cleanCategory(input.newCategory || input.category || "");
  if (!category) return { error: "Choose a category." };
  if (category.length > 40) return { error: "That category name is too long." };
  if (/[<>]/.test(category)) return { error: "That category name will not work." };

  const content = sanitizePostHtml(input.content || "");
  if (content.length > 200000) return { error: "This writing is too long." };
  if (!input.draft && !hasSubstance(content)) {
    return { error: "Write something before publishing." };
  }

  const now = new Date().toISOString();
  const id = input.id || randomUUID();
  const existing = input.id ? getPost(input.id) : undefined;
  if (input.id && !existing) return { error: "This writing is no longer here." };

  const pinned = Boolean(input.pinned) && !input.draft;

  updateDatabase((db) => {
    if (pinned) {
      for (const post of db.posts) {
        if (post.id !== id) post.pinned = false;
      }
    }
    const next = {
      id,
      title,
      titleFont,
      content,
      category,
      isPrivate: Boolean(input.isPrivate),
      draft: Boolean(input.draft),
      pinned,
      createdAt: existing?.createdAt || now,
      updatedAt: now,
    };
    const index = db.posts.findIndex((post) => post.id === id);
    if (index >= 0) db.posts[index] = next;
    else db.posts.push(next);
  });

  redirect(`/post/${id}`);
}

export async function deletePost(formData: FormData) {
  if (!(await isAuthor())) redirect("/login");
  const id = String(formData.get("id") || "");
  updateDatabase((db) => {
    db.posts = db.posts.filter((post) => post.id !== id);
    db.comments = db.comments.filter((comment) => comment.postId !== id);
  });
  redirect("/");
}

export async function addComment(formData: FormData) {
  const postId = String(formData.get("postId") || "");
  const post = getPost(postId);
  if (!post || post.draft || post.isPrivate) redirect("/");

  const name = String(formData.get("name") || "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 80);
  const body = String(formData.get("body") || "")
    .replace(/\r\n/g, "\n")
    .trim()
    .slice(0, 2000);
  if (!name || !body) redirect(`/post/${postId}?comment=missing#comments`);

  updateDatabase((db) => {
    db.comments.push({
      id: randomUUID(),
      postId,
      name,
      body,
      createdAt: new Date().toISOString(),
    });
  });
  redirect(`/post/${postId}#comments`);
}

export async function deleteComment(formData: FormData) {
  if (!(await isAuthor())) redirect("/login");
  const id = String(formData.get("id") || "");
  const postId = String(formData.get("postId") || "");
  updateDatabase((db) => {
    db.comments = db.comments.filter((comment) => comment.id !== id);
  });
  redirect(`/post/${postId}#comments`);
}
