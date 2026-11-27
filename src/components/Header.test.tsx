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

describe("thanh điều hướng", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockUsePathname.mockReturnValue("/");
  });

  it("hiện liên kết đăng nhập cho khách", () => {
    mockUseSession.mockReturnValue({
      data: null,
      status: "unauthenticated",
      update: mockUpdate,
    });

    render(<Header />);

    expect(screen.getByRole("link", { name: "Đăng nhập" })).toBeInTheDocument();
  });

  it("hiện menu thành viên nhưng không hiện liên kết quản trị", () => {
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

  it("hiện liên kết kiểm duyệt cho quản trị viên", () => {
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

  it("cập nhật phiên sau khi điều hướng phía client", async () => {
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
