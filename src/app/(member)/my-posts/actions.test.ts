import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const { mockAuth, mockRevalidatePath } = vi.hoisted(() => ({
  mockAuth: vi.fn(),
  mockRevalidatePath: vi.fn(),
}));

vi.mock("@/auth", () => ({ auth: mockAuth }));
vi.mock("next/cache", () => ({ revalidatePath: mockRevalidatePath }));

import { db } from "@/lib/db";
import { createPostAction, resolvePostAction } from "./actions";

const originalPosts = db.posts.map((post) => ({ ...post }));
const originalNextPostId = db.nextPostId;

const memberSession = {
  user: {
    id: "u1",
    name: "Nguyễn Văn An",
    email: "sv01@ptit.edu.vn",
    role: "member",
  },
  expires: "2099-01-01T00:00:00.000Z",
};

const validFormData = (): FormData => {
  const formData = new FormData();
  formData.set("title", "Mất tai nghe không dây");
  formData.set("kind", "Thất lạc");
  formData.set("category", "Khác");
  formData.set("place", "Thư viện");
  formData.set("date", "2026-11-10");
  formData.set("description", "Mô tả đủ dài để đăng một tin hợp lệ.");
  formData.set("contactType", "Zalo");
  formData.set("contact", "0912345678");
  return formData;
};

describe("các hành động tin đăng của tôi", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    db.posts.splice(
      0,
      db.posts.length,
      ...originalPosts.map((post) => ({ ...post })),
    );
    db.nextPostId = originalNextPostId;
  });

  it("trả đủ lỗi kiểm tra và các giá trị đã nhập", async () => {
    mockAuth.mockResolvedValue(memberSession);

    const state = await createPostAction(
      { errors: {}, values: {} },
      new FormData(),
    );

    expect(state.errors).toMatchObject({
      title: "Tiêu đề tối thiểu 5 ký tự",
      kind: "Hãy chọn loại tin",
      category: "Hãy chọn danh mục",
      place: "Hãy chọn địa điểm",
      date: "Hãy chọn ngày",
      description: "Mô tả tối thiểu 20 ký tự",
      contact: "Số Zalo gồm 10 chữ số, bắt đầu bằng 0",
    });
    expect(state.values.contactType).toBe("Zalo");
  });

  it("giữ dữ liệu hợp lệ khi người gọi không có quyền đăng tin", async () => {
    mockAuth.mockResolvedValue({
      user: {
        id: "u3",
        name: "Quản trị Chợ",
        email: "admin@ptit.edu.vn",
        role: "admin",
      },
      expires: "2099-01-01T00:00:00.000Z",
    });

    const state = await createPostAction(
      { errors: {}, values: {} },
      validFormData(),
    );

    expect(state.message).toBe("Không có quyền");
    expect(state.values.title).toBe("Mất tai nghe không dây");
    expect(db.posts).toHaveLength(36);
  });

  it("tạo tin pending và xóa trắng form", async () => {
    mockAuth.mockResolvedValue(memberSession);

    const state = await createPostAction(
      { errors: {}, values: {} },
      validFormData(),
    );

    expect(state).toEqual({
      errors: {},
      values: {},
      message: "Đã gửi tin, chờ kiểm duyệt",
      ok: true,
    });
    expect(db.posts[0]).toMatchObject({
      id: 37,
      title: "Mất tai nghe không dây",
      status: "pending",
    });
    expect(mockRevalidatePath).toHaveBeenCalledWith("/my-posts");
  });

  it("lưu ảnh đính kèm dạng data URL trong bộ nhớ", async () => {
    mockAuth.mockResolvedValue(memberSession);
    const formData = validFormData();
    formData.set(
      "image",
      new File([new Uint8Array([137, 80, 78, 71])], "do-vat.png", {
        type: "image/png",
      }),
    );

    await createPostAction({ errors: {}, values: {} }, formData);

    expect(db.posts[0]?.imageUrl).toMatch(/^data:image\/png;base64,/);
  });

  it("đánh dấu tin đã duyệt của chính mình và làm mới các trang công khai", async () => {
    mockAuth.mockResolvedValue(memberSession);

    await resolvePostAction(2);

    expect(db.posts.find((post) => post.id === 2)?.resolved).toBe(true);
    expect(mockRevalidatePath.mock.calls).toEqual([
      ["/my-posts"],
      ["/posts"],
      ["/"],
      ["/posts/2"],
      ["/sitemap.xml"],
    ]);
  });

  it("từ chối yêu cầu đánh dấu khi không có quyền", async () => {
    mockAuth.mockResolvedValue({
      user: {
        id: "u3",
        name: "Quản trị Chợ",
        email: "admin@ptit.edu.vn",
        role: "admin",
      },
      expires: "2099-01-01T00:00:00.000Z",
    });

    await expect(resolvePostAction(2)).rejects.toThrow("Không có quyền");
  });
});
