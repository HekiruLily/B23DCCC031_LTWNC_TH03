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

describe("nghiệp vụ tin đăng của tôi", () => {
  afterEach(() => {
    db.posts.splice(
      0,
      db.posts.length,
      ...originalPosts.map((post) => ({ ...post })),
    );
    db.nextPostId = originalNextPostId;
  });

  it("sv01 có 27 tin và trang đầu có 8 tin với con trỏ 8", () => {
    const page = listMine("sv01@ptit.edu.vn", undefined);
    expect(page.total).toBe(27);
    expect(page.items).toHaveLength(8);
    expect(page.nextCursor).toBe(8);
  });

  it("trang cuối của sv01 có 3 tin và không còn con trỏ", () => {
    const page = listMine("sv01@ptit.edu.vn", undefined, 24);
    expect(page.items).toHaveLength(3);
    expect(page.nextCursor).toBeNull();
  });

  it("lọc tin chờ duyệt của sv01 còn 3 tin", () => {
    const page = listMine("sv01@ptit.edu.vn", "pending");
    expect(page.total).toBe(3);
    expect(page.items).toHaveLength(3);
    expect(page.nextCursor).toBeNull();
  });

  it("sv02 chỉ có 9 tin của chính mình", () => {
    const page = listMine("sv02@ptit.edu.vn", undefined, 0, 16);
    expect(page.total).toBe(9);
    expect(page.items).toHaveLength(9);
    expect(
      page.items.every((post) => post.authorEmail === "sv02@ptit.edu.vn"),
    ).toBe(true);
  });

  it("đăng tin tạo tin pending, ghép liên hệ và đưa lên đầu mảng", () => {
    const post = submitPost("sv01@ptit.edu.vn", validInput);
    expect(post.status).toBe("pending");
    expect(post.description).toContain("\nLiên hệ: Zalo 0912345678");
    expect(db.posts[0]).toBe(post);
    expect(db.nextPostId).toBe(originalNextPostId + 1);
  });

  it("đánh dấu đã nhận trả đúng not-found, forbidden, not-approved và ok", () => {
    expect(resolvePost("sv01@ptit.edu.vn", 999)).toBe("not-found");
    expect(resolvePost("sv01@ptit.edu.vn", 1)).toBe("forbidden");
    expect(resolvePost("sv02@ptit.edu.vn", 5)).toBe("not-approved");
    expect(resolvePost("sv01@ptit.edu.vn", 2)).toBe("ok");
    expect(db.posts.find((post) => post.id === 2)?.resolved).toBe(true);
  });

  it("chỉ phân tích ba trạng thái hợp lệ", () => {
    expect(parseStatus("pending")).toBe("pending");
    expect(parseStatus("approved")).toBe("approved");
    expect(parseStatus("hidden")).toBe("hidden");
    expect(parseStatus("khác")).toBeUndefined();
  });
});
