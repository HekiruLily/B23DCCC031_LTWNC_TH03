import { db } from "./db";
import type { PostInput } from "./post-validate";
import type { Category, Kind, Place, Post, PostStatus } from "@/types";

export interface MinePage {
  items: Post[];
  nextCursor: number | null;
  total: number;
}

export type ResolvePostResult =
  | "not-found"
  | "forbidden"
  | "not-approved"
  | "ok";

export function parseStatus(value: unknown): PostStatus | undefined {
  return value === "pending" || value === "approved" || value === "hidden"
    ? value
    : undefined;
}

export function listMine(
  email: string,
  status: PostStatus | "" | undefined,
  cursor = 0,
  size = 8,
): MinePage {
  const start = Math.max(0, Math.trunc(cursor));
  const pageSize = Math.max(0, Math.trunc(size));
  const matched = db.posts.filter(
    (post) =>
      post.authorEmail === email && (!status || post.status === status),
  );
  const items = matched.slice(start, start + pageSize);
  const consumed = start + items.length;

  return {
    items,
    nextCursor: consumed < matched.length ? consumed : null,
    total: matched.length,
  };
}

export function submitPost(
  email: string,
  input: PostInput,
  imageUrl?: string,
): Post {
  const post: Post = {
    id: db.nextPostId,
    title: input.title.trim(),
    kind: input.kind as Kind,
    category: input.category as Category,
    place: input.place as Place,
    date: input.date,
    description: `${input.description.trim()}\nLiên hệ: ${input.contactType} ${input.contact.trim()}`,
    imageUrl,
    authorEmail: email,
    status: "pending",
    resolved: false,
  };

  db.nextPostId += 1;
  db.posts.unshift(post);
  return post;
}

export function resolvePost(email: string, id: number): ResolvePostResult {
  const post = db.posts.find((candidate) => candidate.id === id);

  if (!post) {
    return "not-found";
  }
  if (post.authorEmail !== email) {
    return "forbidden";
  }
  if (post.status !== "approved") {
    return "not-approved";
  }

  post.resolved = true;
  return "ok";
}
