import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { toPostInput, type PostFormState } from "@/lib/post-validate";
import PostForm from "./PostForm";

const emptyState: PostFormState = { errors: {}, values: {} };

describe("form đăng tin", () => {
  it("hiện lỗi do action trả về ngay dưới đúng ô", async () => {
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
    await user.click(screen.getByRole("button", { name: "Đăng tin" }));

    const alert = await screen.findByRole("alert");
    expect(alert).toHaveTextContent("Tiêu đề tối thiểu 5 ký tự");
    expect(screen.getByLabelText("Tiêu đề")).toHaveValue("abc");
  });

  it("gửi đúng kind, loại liên hệ và thông tin liên hệ trong FormData", async () => {
    const user = userEvent.setup();
    const action = vi.fn(
      async (
        previousState: PostFormState,
        formData: FormData,
      ): Promise<PostFormState> => {
        void previousState;
        void formData;
        return { errors: {}, values: {} };
      },
    );
    render(<PostForm action={action} />);

    await user.type(screen.getByLabelText("Tiêu đề"), "Mất tai nghe");
    await user.selectOptions(screen.getByLabelText("Loại tin"), "Thất lạc");
    await user.selectOptions(screen.getByLabelText("Danh mục"), "Khác");
    await user.selectOptions(screen.getByLabelText("Địa điểm"), "Thư viện");
    await user.type(screen.getByLabelText("Ngày"), "2020-01-01");
    await user.type(
      screen.getByLabelText("Mô tả"),
      "Mô tả đủ dài cho một tin đăng hợp lệ.",
    );
    await user.selectOptions(screen.getByLabelText("Loại liên hệ"), "Email");
    await user.type(
      screen.getByLabelText("Thông tin liên hệ"),
      "sv01@ptit.edu.vn",
    );
    await user.click(screen.getByRole("button", { name: "Đăng tin" }));

    await waitFor(() => expect(action).toHaveBeenCalledOnce());
    const formData = action.mock.calls[0]?.[1];
    expect(formData).toBeInstanceOf(FormData);
    expect(formData?.get("kind")).toBe("Thất lạc");
    expect(formData?.get("contactType")).toBe("Email");
    expect(formData?.get("contact")).toBe("sv01@ptit.edu.vn");
  });

  it("hiện thông báo không có quyền và giữ lại tiêu đề đã nhập", async () => {
    const user = userEvent.setup();
    const action = vi.fn(
      async (
        previousState: PostFormState,
        formData: FormData,
      ): Promise<PostFormState> => {
        void previousState;
        return {
          errors: {},
          values: toPostInput(formData),
          message: "Không có quyền",
        };
      },
    );
    render(<PostForm action={action} />);

    await user.type(screen.getByLabelText("Tiêu đề"), "Mất tai nghe");
    await user.click(screen.getByRole("button", { name: "Đăng tin" }));

    expect(await screen.findByRole("status")).toHaveTextContent(
      "Không có quyền",
    );
    expect(screen.getByLabelText("Tiêu đề")).toHaveValue("Mất tai nghe");
  });

  it("mặc định chọn loại liên hệ Zalo", () => {
    const action = vi.fn(
      async (): Promise<PostFormState> => emptyState,
    );
    render(<PostForm action={action} />);

    expect(screen.getByLabelText("Loại liên hệ")).toHaveValue("Zalo");
    expect(screen.getByLabelText("Ảnh đồ vật")).toHaveAttribute(
      "accept",
      "image/*",
    );
    expect(screen.getByRole("button", { name: "Đăng tin" })).toBeEnabled();
  });
});
