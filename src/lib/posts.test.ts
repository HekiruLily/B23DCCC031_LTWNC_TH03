import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { db } from "./db";
import {
  getPublicPostById,
  getPublicPosts,
  type PublicPostFilters,
} from "./posts";
import type { Post } from "../types";

async function finishQuery(filters?: PublicPostFilters): Promise<Post[]> {
  const result = getPublicPosts(filters);
  await vi.advanceTimersByTimeAsync(600);
  return result;
}

describe("public posts", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("only returns approved and unresolved posts after 600 ms", async () => {
    let settled = false;
    const result = getPublicPosts().then((posts) => {
      settled = true;
      return posts;
    });

    await vi.advanceTimersByTimeAsync(599);
    expect(settled).toBe(false);

    await vi.advanceTimersByTimeAsync(1);
    const posts = await result;
    expect(posts).toHaveLength(24);
    expect(
      posts.every((post) => post.status === "approved" && !post.resolved),
    ).toBe(true);
  });

  it("filters the title case-insensitively and filters by kind", async () => {
    const cardPosts = await finishQuery({ q: "THẺ" });
    const lostPhonePosts = await finishQuery({
      q: "điện thoại",
      kind: "Thất lạc",
    });

    expect(cardPosts).toHaveLength(5);
    expect(lostPhonePosts).toHaveLength(3);
  });

  it("sorts a copied list without changing db.posts", async () => {
    const originalIds = db.posts.map((post) => post.id);
    const newest = await finishQuery({ sort: "date-desc" });
    const oldest = await finishQuery({ sort: "date-asc" });

    expect(newest[0]?.title).toBe("Nhặt được thẻ ngân hàng");
    expect(oldest[0]?.title).toBe("Mất thẻ sinh viên");
    expect(db.posts.map((post) => post.id)).toEqual(originalIds);
  });

  it("does not expose pending, hidden, or unknown posts by id", async () => {
    await expect(getPublicPostById(2)).resolves.toMatchObject({ id: 2 });
    await expect(getPublicPostById(5)).resolves.toBeUndefined();
    await expect(getPublicPostById(6)).resolves.toBeUndefined();
    await expect(getPublicPostById(999)).resolves.toBeUndefined();
  });
});
