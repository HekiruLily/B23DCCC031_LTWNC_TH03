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

describe("login actions", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns the expected message for invalid credentials", async () => {
    mockSignIn.mockRejectedValue(new MockAuthError());

    await expect(login({}, new FormData())).resolves.toEqual({
      error: "Email hoặc mật khẩu không đúng",
    });
  });

  it("rethrows errors that are not AuthError instances", async () => {
    const error = new Error("redirect");
    mockSignIn.mockRejectedValue(error);

    await expect(login({}, new FormData())).rejects.toBe(error);
  });

  it("creates the session without redirecting before the provider updates", async () => {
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

  it("signs out and redirects to the home page", async () => {
    mockSignOut.mockResolvedValue(undefined);

    await logout();

    expect(mockSignOut).toHaveBeenCalledWith({ redirectTo: "/" });
  });
});
