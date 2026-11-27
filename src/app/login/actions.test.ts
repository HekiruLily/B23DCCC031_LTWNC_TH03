import { beforeEach, describe, expect, it, vi } from "vitest";

const { MockAuthError, mockSignIn, mockSignOut } = vi.hoisted(() => ({
  MockAuthError: class extends Error {},
  mockSignIn: vi.fn(),
  mockSignOut: vi.fn(),
}));

vi.mock("next-auth", () => ({ AuthError: MockAuthError }));
vi.mock("@/auth", () => ({
  signIn: mockSignIn,
  signOut: mockSignOut,
}));

import { login, logout } from "./actions";

describe("các hành động đăng nhập", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("trả thông báo đúng khi thông tin đăng nhập sai", async () => {
    mockSignIn.mockRejectedValue(new MockAuthError());

    await expect(login({}, new FormData())).resolves.toEqual({
      error: "Email hoặc mật khẩu không đúng",
    });
  });

  it("ném lại lỗi không phải AuthError", async () => {
    const error = new Error("redirect");
    mockSignIn.mockRejectedValue(error);

    await expect(login({}, new FormData())).rejects.toBe(error);
  });

  it("tạo phiên nhưng chưa chuyển trang trước khi provider cập nhật", async () => {
    const formData = new FormData();
    formData.set("email", "sv01@ptit.edu.vn");
    formData.set("password", "sv123456");
    formData.set("redirectTo", "/my-posts");
    mockSignIn.mockResolvedValue("/my-posts");

    await expect(login({}, formData)).resolves.toEqual({
      redirectTo: "/my-posts",
    });
    expect(mockSignIn).toHaveBeenCalledWith("credentials", {
      email: "sv01@ptit.edu.vn",
      password: "sv123456",
      redirect: false,
      redirectTo: "/my-posts",
    });
  });

  it("đăng xuất và chuyển về trang chủ", async () => {
    mockSignOut.mockResolvedValue(undefined);

    await logout();

    expect(mockSignOut).toHaveBeenCalledWith({ redirectTo: "/" });
  });
});
