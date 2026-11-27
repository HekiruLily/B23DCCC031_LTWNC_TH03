import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { toPostInput, type PostFormState } from "@/lib/post-validate";
import PostForm from "./PostForm";

describe("PostForm", () => {
  it("renders all labelled controls with Zalo selected by default", () => {
    const action = vi.fn(
      async (): Promise<PostFormState> => ({
        errors: {},
        values: {},
      }),
    );

    render(<PostForm action={action} />);

    expect(screen.getByLabelText("Tiêu đề")).toBeInTheDocument();
    expect(screen.getByLabelText("Loại tin")).toBeInTheDocument();
    expect(screen.getByLabelText("Danh mục")).toBeInTheDocument();
    expect(screen.getByLabelText("Địa điểm")).toBeInTheDocument();
    expect(screen.getByLabelText("Ngày")).toBeInTheDocument();
    expect(screen.getByLabelText("Mô tả")).toBeInTheDocument();
    expect(screen.getByLabelText("Loại liên hệ")).toHaveValue("Zalo");
    expect(screen.getByLabelText("Thông tin liên hệ")).toBeInTheDocument();
  });

  it("shows field errors and restores submitted values", async () => {
    const user = userEvent.setup();
    const action = vi.fn(
      async (
        previousState: PostFormState,
        formData: FormData,
      ): Promise<PostFormState> => {
        void previousState;
        return {
          errors: { title: "Tiêu đề tối thiểu 5 ký tự" },
          values: toPostInput(formData),
        };
      },
    );
    render(<PostForm action={action} />);

    await user.type(screen.getByLabelText("Tiêu đề"), "abc");
    await user.selectOptions(screen.getByLabelText("Loại liên hệ"), "Email");
    await user.click(screen.getByRole("button", { name: "Đăng tin" }));

    expect(
      await screen.findByText("Tiêu đề tối thiểu 5 ký tự"),
    ).toHaveAttribute("role", "alert");
    await waitFor(() => {
      expect(screen.getByLabelText("Tiêu đề")).toHaveValue("abc");
      expect(screen.getByLabelText("Loại liên hệ")).toHaveValue("Email");
    });
  });
});
