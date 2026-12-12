export type Post = {
  id: string;
  title: string;
  titleFont?: string;
  content: string;
  category: string;
  isPrivate: boolean;
  draft: boolean;
  pinned: boolean;
  createdAt: string;
  updatedAt: string;
};

export type Comment = {
  id: string;
  postId: string;
  name: string;
  body: string;
  createdAt: string;
};

export type Database = {
  posts: Post[];
  comments: Comment[];
  fonts: string[];
};
