import { HomeBoard } from "@/components/HomeBoard";
import { isAuthor } from "@/lib/auth";
import { getAllPosts, listCategories } from "@/lib/store";

export default async function HomePage() {
  const author = await isAuthor();
  const posts = getAllPosts()
    .filter((post) => author || (!post.draft && !post.isPrivate))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  return <HomeBoard posts={posts} categories={listCategories()} />;
}
