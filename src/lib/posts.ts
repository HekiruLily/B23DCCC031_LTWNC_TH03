import { db } from "./db";
import type { Kind, Post } from "../types";

export type PostSort = "date-desc" | "date-asc";

export interface PublicPostFilters {
  q?: string;
  kind?: Kind;
  sort?: PostSort;
}

const isPublicPost = (post: Post): boolean =>
  post.status === "approved" && !post.resolved;

export async function getPublicPosts(
  filters: PublicPostFilters = {},
): Promise<Post[]> {
  await new Promise((resolve) => setTimeout(resolve, 600));

  const query = filters.q?.trim().toLocaleLowerCase("vi");
  const filteredPosts = db.posts.filter(
    (post) =>
      isPublicPost(post) &&
      (!query || post.title.toLocaleLowerCase("vi").includes(query)) &&
      (!filters.kind || post.kind === filters.kind),
  );

  if (!filters.sort) {
    return filteredPosts;
  }

  const direction = filters.sort === "date-desc" ? -1 : 1;
  return [...filteredPosts].sort(
    (first, second) => direction * first.date.localeCompare(second.date),
  );
}

export async function getPublicPostById(
  id: number,
): Promise<Post | undefined> {
  return db.posts.find((post) => post.id === id && isPublicPost(post));
}
