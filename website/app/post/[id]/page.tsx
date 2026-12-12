import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { addComment, deleteComment } from "@/app/actions";
import { DeletePostButton } from "@/components/DeletePostButton";
import { isAuthor } from "@/lib/auth";
import { sanitizePostHtml } from "@/lib/sanitize";
import { getAllPosts, getComments, getPost, listEditorFonts } from "@/lib/store";
import { formatLongDate, withPublicSrc } from "@/lib/text";

type PageProps = { params: Promise<{ id: string }> };

export function generateStaticParams() {
  if (process.env.GITHUB_PAGES !== "1") return [];
  return getAllPosts()
    .filter((post) => !post.draft && !post.isPrivate)
    .map((post) => ({ id: post.id }));
}

async function loadReadablePost(id: string) {
  const post = getPost(id);
  if (!post) return null;
  if ((post.draft || post.isPrivate) && !(await isAuthor())) return null;
  return post;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params;
  const post = await loadReadablePost(id);
  if (!post) return { title: "Not found" };
  return { title: post.title };
}

export default async function PostPage({ params }: PageProps) {
  const { id } = await params;
  const post = await loadReadablePost(id);
  if (!post) notFound();
  const author = await isAuthor();
  const comments = !post.draft && !post.isPrivate ? getComments(post.id) : [];
  const showComments = !post.draft && !post.isPrivate;

  return (
    <div className="sheet">
      <article className="reading">
        <div className="badges">
          {post.isPrivate && <span className="pill sage">Private</span>}
          {post.draft && <span className="pill draft">Draft</span>}
          <Link className="pill" href={`/?category=${encodeURIComponent(post.category)}`}>
            {post.category}
          </Link>
        </div>
        <h1
          className="post-title"
          style={{ fontFamily: post.titleFont && listEditorFonts().includes(post.titleFont) ? post.titleFont : "Pangolin" }}
        >
          {post.title}
        </h1>
        <p className="post-date">{formatLongDate(post.createdAt)}</p>
        {author && (
          <div className="owner-row">
            <Link href={`/write/${post.id}`}>Edit</Link>
            <DeletePostButton id={post.id} />
          </div>
        )}
        <div className="prose" dangerouslySetInnerHTML={{ __html: withPublicSrc(sanitizePostHtml(post.content)) }} />
      </article>

      {showComments && (
        <section className="comments reading" id="comments">
          <h2>Comments</h2>
          {comments.map((comment) => (
            <article key={comment.id} className="comment">
              <div className="comment-top">
                <strong>{comment.name}</strong>
                <span>{formatLongDate(comment.createdAt)}</span>
                {author && (
                  <form action={deleteComment}>
                    <input type="hidden" name="id" value={comment.id} />
                    <input type="hidden" name="postId" value={post.id} />
                    <button type="submit" className="text-button">
                      Delete
                    </button>
                  </form>
                )}
              </div>
              <p>{comment.body}</p>
            </article>
          ))}
          {process.env.GITHUB_PAGES === "1" ? null : (
            <form className="comment-form" action={addComment}>
              <h3>Leave a comment</h3>
              <input type="hidden" name="postId" value={post.id} />
              <input name="name" placeholder="Name" aria-label="Name" maxLength={80} required />
              <textarea name="body" placeholder="Comment" aria-label="Comment" maxLength={2000} required rows={4} />
              <button className="btn" type="submit">
                Leave a comment
              </button>
            </form>
          )}
        </section>
      )}
    </div>
  );
}
