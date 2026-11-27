import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  toPostInput,
  today,
  validatePost,
  type PostInput,
} from "./post-validate";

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

describe("post validation", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 10, 27, 12));
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("normalizes missing object and FormData values", () => {
    expect(toPostInput({})).toEqual({
      title: "",
      kind: "",
      category: "",
      place: "",
      date: "",
      description: "",
      contactType: "Zalo",
      contact: "",
    });

    const formData = new FormData();
    formData.set("title", "Mất ví da");
    formData.set("contactType", "Email");
    expect(toPostInput(formData)).toMatchObject({
      title: "Mất ví da",
      contactType: "Email",
    });
  });

  it("returns today's date as YYYY-MM-DD", () => {
    expect(today()).toBe("2026-11-27");
  });

  it("reports every required error for an empty form", () => {
    expect(validatePost(toPostInput({}))).toEqual({
      title: "Tiêu đề tối thiểu 5 ký tự",
      kind: "Hãy chọn loại tin",
      category: "Hãy chọn danh mục",
      place: "Hãy chọn địa điểm",
      date: "Hãy chọn ngày",
      description: "Mô tả tối thiểu 20 ký tự",
      contact: "Số Zalo gồm 10 chữ số, bắt đầu bằng 0",
    });
  });

  it("rejects future and invalid calendar dates", () => {
    expect(
      validatePost({ ...validInput, date: "2026-11-28" }).date,
    ).toBe("Ngày không được ở tương lai");
    expect(validatePost({ ...validInput, date: "2026-02-30" }).date).toBe(
      "Hãy chọn ngày",
    );
  });

  it("validates each contact type", () => {
    expect(
      validatePost({ ...validInput, contactType: "SĐT", contact: "123" })
        .contact,
    ).toBe("Số điện thoại gồm 10 chữ số, bắt đầu bằng 0");
    expect(
      validatePost({ ...validInput, contactType: "Email", contact: "abc" })
        .contact,
    ).toBe("Email không hợp lệ");
    expect(
      validatePost({ ...validInput, contactType: "Khác" }).contact,
    ).toBe("Hãy chọn loại liên hệ");
  });

  it("accepts a fully valid post", () => {
    expect(validatePost(validInput)).toEqual({});
    expect(
      validatePost({
        ...validInput,
        contactType: "Email",
        contact: "sv01@ptit.edu.vn",
      }),
    ).toEqual({});
  });
});
