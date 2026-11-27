import { afterEach, describe, expect, it } from "vitest";
import { db } from "./db";
import {
  listMine,
  parseStatus,
  resolvePost,
  submitPost,
} from "./my-posts";
import type { PostInput } from "./post-validate";

const originalPosts = db.posts.map((post) => ({ ...post }));
const originalNextPostId = db.nextPostId;

const validInput: PostInput = {
  title: "Mất tai nghe không dây",
  kind: "Thất lạc",
  category: "Khác",
  place: "Thư viện",
  date: "2026-11-10",
  description: "Mô tả đủ dài để đăng một tin hợp lệ.",
  contactType: "Zalo",
  contact: "0912345678",
};

describe("my posts business logic", () => {
  afterEach(() => {
    db.posts.splice(
      0,
      db.posts.length,
      ...originalPosts.map((post) => ({ ...post })),
    );
    db.nextPostId = originalNextPostId;
  });

  it("parses only supported statuses", () => {
    expect(parseStatus("pending")).toBe("pending");
    expect(parseStatus("approved")).toBe("approved");
    expect(parseStatus("hidden")).toBe("hidden");
    expect(parseStatus("unknown")).toBeUndefined();
    expect(parseStatus(undefined)).toBeUndefined();
  });

  it("paginates only the signed-in user's posts", () => {
    const firstMemberPage = listMine("sv01@ptit.edu.vn", undefined);
    const secondMember = listMine("sv02@ptit.edu.vn", undefined, 0, 16);

    expect(firstMemberPage.items).toHaveLength(8);
    expect(firstMemberPage.total).toBe(27);
    expect(firstMemberPage.nextCursor).toBe(8);
    expect(secondMember.items).toHaveLength(9);
    expect(secondMember.total).toBe(9);
    expect(
      secondMember.items.every(
        (post) => post.authorEmail === "sv02@ptit.edu.vn",
      ),
    ).toBe(true);
  });

  it("filters pending posts before calculating totals", () => {
    const page = listMine("sv01@ptit.edu.vn", "pending");

    expect(page.items).toHaveLength(3);
    expect(page.total).toBe(3);
    expect(page.nextCursor).toBeNull();
  });

  it("adds a pending post to the beginning and advances the id", () => {
    const post = submitPost("sv01@ptit.edu.vn", validInput);

    expect(post).toMatchObject({
      id: originalNextPostId,
      status: "pending",
      resolved: false,
      authorEmail: "sv01@ptit.edu.vn",
    });
    expect(post.description).toContain("\nLiên hệ: Zalo 0912345678");
    expect(db.posts[0]).toBe(post);
    expect(db.nextPostId).toBe(originalNextPostId + 1);
  });

  it("enforces ownership and approved status when resolving", () => {
    expect(resolvePost("sv01@ptit.edu.vn", 999)).toBe("not-found");
    expect(resolvePost("sv01@ptit.edu.vn", 1)).toBe("forbidden");
    expect(resolvePost("sv02@ptit.edu.vn", 5)).toBe("not-approved");
    expect(resolvePost("sv01@ptit.edu.vn", 2)).toBe("ok");
    expect(db.posts.find((post) => post.id === 2)?.resolved).toBe(true);
  });
});
