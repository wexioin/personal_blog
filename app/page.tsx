import Link from "next/link";
import { PostCard } from "@/components/PostCard";
import { isAuthor } from "@/lib/auth";
import { getAllPosts, listCategories } from "@/lib/store";
import type { Post } from "@/lib/types";

function inCategory(post: Post, category: string) {
  return !category || post.category === category;
}

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const params = await searchParams;
  const category = typeof params.category === "string" ? params.category : "";
  const author = await isAuthor();
  const posts = getAllPosts();
  const published = posts
    .filter((post) => !post.draft && (author || !post.isPrivate) && inCategory(post, category))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const pinned = published.find((post) => post.pinned);
  const recent = published.filter((post) => post.id !== pinned?.id);
  const drafts = author
    ? posts
        .filter((post) => post.draft && inCategory(post, category))
        .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
    : [];
  const categories = listCategories();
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
