import { render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const { mockUpdate, mockUsePathname, mockUseSession } = vi.hoisted(() => ({
  mockUpdate: vi.fn(),
  mockUsePathname: vi.fn(),
  mockUseSession: vi.fn(),
}));

vi.mock("next/navigation", () => ({ usePathname: mockUsePathname }));
vi.mock("next-auth/react", () => ({ useSession: mockUseSession }));
vi.mock("@/app/login/actions", () => ({ logout: vi.fn() }));

import Header from "./Header";

describe("Header", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockUsePathname.mockReturnValue("/");
  });

  it("shows the login link to guests", () => {
    mockUseSession.mockReturnValue({
      data: null,
      status: "unauthenticated",
      update: mockUpdate,
    });

    render(<Header />);

    expect(screen.getByRole("link", { name: "Đăng nhập" })).toBeInTheDocument();
  });

  it("shows member navigation without the admin link", () => {
    mockUseSession.mockReturnValue({
      data: {
        user: { name: "Nguyễn Văn An", role: "member" },
        expires: "2099-01-01T00:00:00.000Z",
      },
      status: "authenticated",
      update: mockUpdate,
    });

    render(<Header />);

    expect(
      screen.getByText("Xin chào, Nguyễn Văn An (member)"),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Tin của tôi" })).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Quản trị" })).toBeNull();
  });

  it("shows the moderation link to admins", () => {
    mockUseSession.mockReturnValue({
      data: {
        user: { name: "Quản trị Chợ", role: "admin" },
        expires: "2099-01-01T00:00:00.000Z",
      },
      status: "authenticated",
      update: mockUpdate,
    });

    render(<Header />);

    expect(screen.getByRole("link", { name: "Quản trị" })).toBeInTheDocument();
  });

  it("refreshes the session after a client-side navigation", async () => {
    mockUsePathname.mockReturnValue("/login");
    mockUseSession.mockReturnValue({
      data: null,
      status: "unauthenticated",
      update: mockUpdate,
    });
    const { rerender } = render(<Header />);

    mockUsePathname.mockReturnValue("/my-posts");
    rerender(<Header />);

    await waitFor(() => expect(mockUpdate).toHaveBeenCalledOnce());
  });
});
