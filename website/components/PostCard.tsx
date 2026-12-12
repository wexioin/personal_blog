import Link from "next/link";
import type { Post } from "@/lib/types";
import { excerpt, firstImage, formatCardDate, publicSrc } from "@/lib/text";

export function PostCard({ post, featured = false }: { post: Post; featured?: boolean }) {
  const image = firstImage(post.content);
  const className = ["card", featured ? "featured" : "", image ? "" : "no-photo"].filter(Boolean).join(" ");
  return (
    <Link href={`/post/${post.id}`} className={className}>
      {image ? <img src={publicSrc(image)} alt="" /> : null}
      <span className="card-body">
        <span className="badges">
          {post.isPrivate && <span className="pill sage">Private</span>}
          {post.draft && <span className="pill draft">Draft</span>}
          <span className="pill">{post.category}</span>
        </span>
        <span className="card-title">{post.title}</span>
        {excerpt(post.content) ? <span className="card-excerpt">{excerpt(post.content)}</span> : null}
        <span className="card-date">{formatCardDate(post.draft ? post.updatedAt : post.createdAt)}</span>
      </span>
    </Link>
  );
}
