import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const { mockAuth, mockRevalidatePath } = vi.hoisted(() => ({
  mockAuth: vi.fn(),
  mockRevalidatePath: vi.fn(),
}));

vi.mock("@/auth", () => ({ auth: mockAuth }));
vi.mock("next/cache", () => ({ revalidatePath: mockRevalidatePath }));

import { db } from "@/lib/db";
import { moderatePost } from "./actions";

describe("hành động kiểm duyệt tin", () => {
  const pendingPost = db.posts.find((post) => post.id === 5);

  beforeEach(() => {
    vi.clearAllMocks();
    if (pendingPost) {
      pendingPost.status = "pending";
    }
  });

  afterEach(() => {
    if (pendingPost) {
      pendingPost.status = "pending";
    }
  });

  it("từ chối người gọi không có quyền kiểm duyệt", async () => {
    mockAuth.mockResolvedValue({
      user: {
        id: "u1",
        name: "Nguyễn Văn An",
        email: "sv01@ptit.edu.vn",
        role: "member",
      },
      expires: "2099-01-01T00:00:00.000Z",
    });

    await expect(moderatePost(5, "approved")).rejects.toThrow(
      "Không có quyền",
    );
    expect(pendingPost?.status).toBe("pending");
  });

  it("chỉ cập nhật tin pending và làm mới mọi trang bị ảnh hưởng", async () => {
    mockAuth.mockResolvedValue({
      user: {
        id: "u3",
        name: "Quản trị Chợ",
        email: "admin@ptit.edu.vn",
        role: "admin",
      },
      expires: "2099-01-01T00:00:00.000Z",
    });

    await moderatePost(5, "approved");

    expect(pendingPost?.status).toBe("approved");
    expect(mockRevalidatePath.mock.calls).toEqual([
      ["/admin"],
      ["/posts"],
      ["/"],
      ["/posts/5"],
      ["/sitemap.xml"],
    ]);
  });
});
