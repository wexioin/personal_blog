"use client";

import Link from "next/link";
import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { PostCard } from "@/components/PostCard";
import type { Post } from "@/lib/types";

function Board({ posts, categories }: { posts: Post[]; categories: string[] }) {
  const category = useSearchParams().get("category") ?? "";
  const inCategory = (post: Post) => !category || post.category === category;
  const published = posts
    .filter((post) => !post.draft && inCategory(post))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const pinned = published.find((post) => post.pinned);
  const recent = published.filter((post) => post.id !== pinned?.id);
  const drafts = posts
    .filter((post) => post.draft && inCategory(post))
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  const emptyCopy = category ? "Nothing in this category yet." : "No writings yet.";

  return (
    <div className="sheet">
      <h2 className="section-label">Categories</h2>
      <div className="chips">
        {categories.map((name) => {
          const active = name === category;
          return (
            <Link
              key={name}
              href={active ? "/" : `/?category=${encodeURIComponent(name)}`}
              className={active ? "chip active" : "chip"}
              aria-current={active ? "page" : undefined}
            >
              {name}
            </Link>
          );
        })}
      </div>

      {pinned && (
        <section>
          <h2 className="section-label">Pinned</h2>
          <PostCard post={pinned} featured />
        </section>
      )}

      {(recent.length > 0 || !pinned) && (
        <section>
          <h2 className="section-label">Recent writings</h2>
          {recent.length === 0 ? (
            <p className="quiet">{emptyCopy}</p>
          ) : (
            <div className="grid">
              {recent.map((post) => (
                <PostCard key={post.id} post={post} />
              ))}
            </div>
          )}
        </section>
      )}

      {drafts.length > 0 && (
        <section>
          <h2 className="section-label">Drafts</h2>
          <div className="grid">
            {drafts.map((post) => (
              <PostCard key={post.id} post={post} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

export function HomeBoard({ posts, categories }: { posts: Post[]; categories: string[] }) {
  return (
    <Suspense>
      <Board posts={posts} categories={categories} />
    </Suspense>
  );
}
