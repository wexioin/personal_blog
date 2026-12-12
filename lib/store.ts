import fs from "fs";
import path from "path";
import { DEFAULT_CATEGORIES, EDITOR_FONTS } from "./fonts";
import type { Comment, Database, Post } from "./types";

const file = path.join(process.cwd(), "data", "posts.json");

function empty(): Database {
  return { posts: [], comments: [], fonts: [] };
}

function read(): Database {
  try {
    const raw = fs.readFileSync(file, "utf8");
    const data = JSON.parse(raw) as Database;
    if (!Array.isArray(data.posts) || !Array.isArray(data.comments)) return empty();
    if (!Array.isArray(data.fonts)) data.fonts = [];
    return data;
  } catch {
    return empty();
  }
}

function write(db: Database) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const tmp = `${file}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(db, null, 2));
  fs.renameSync(tmp, file);
}

export function updateDatabase<T>(fn: (db: Database) => T): T {
  const db = read();
  const result = fn(db);
  write(db);
  return result;
}

export function getAllPosts(): Post[] {
  return read().posts.map((post) => ({ ...post }));
}

export function getPost(id: string): Post | undefined {
  const post = read().posts.find((item) => item.id === id);
  return post ? { ...post } : undefined;
}

export function getComments(postId: string): Comment[] {
  return read()
    .comments.filter((comment) => comment.postId === postId)
    .map((comment) => ({ ...comment }))
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt));
}

export function listEditorFonts(): string[] {
  const names = new Set<string>(EDITOR_FONTS);
  for (const name of read().fonts) {
    if (name) names.add(name);
  }
  return [...names];
}

export function listCategories(): string[] {
  const extras = new Set<string>();
  for (const post of read().posts) {
    if (post.category && !DEFAULT_CATEGORIES.includes(post.category)) {
      extras.add(post.category);
    }
  }
  return [...DEFAULT_CATEGORIES, ...[...extras].sort((a, b) => a.localeCompare(b))];
}
