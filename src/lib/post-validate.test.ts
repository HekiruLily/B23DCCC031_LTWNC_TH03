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

describe("kiểm tra dữ liệu tin đăng", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 10, 27, 12));
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("tin hợp lệ trả về object lỗi rỗng", () => {
    expect(validatePost(validInput)).toEqual({});
  });

  it("form trống báo đủ các lỗi bắt buộc", () => {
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

  it("ngày trong tương lai bị từ chối", () => {
    expect(validatePost({ ...validInput, date: "2026-11-28" }).date).toBe(
      "Ngày không được ở tương lai",
    );
  });

  it("tiêu đề dưới 5 ký tự sau khi trim bị từ chối", () => {
    expect(validatePost({ ...validInput, title: "  abc  " }).title).toBe(
      "Tiêu đề tối thiểu 5 ký tự",
    );
  });

  it("tiêu đề trên 80 ký tự bị từ chối", () => {
    expect(validatePost({ ...validInput, title: "a".repeat(81) }).title).toBe(
      "Tiêu đề tối đa 80 ký tự",
    );
  });

  it("loại tin không tồn tại bị từ chối", () => {
    expect(validatePost({ ...validInput, kind: "Cho tặng" }).kind).toBe(
      "Hãy chọn loại tin",
    );
  });

  it("Email sai định dạng bị từ chối và Email đúng được chấp nhận", () => {
    expect(
      validatePost({ ...validInput, contactType: "Email", contact: "abc" })
        .contact,
    ).toBe("Email không hợp lệ");
    expect(
      validatePost({
        ...validInput,
        contactType: "Email",
        contact: "sv01@ptit.edu.vn",
      }),
    ).toEqual({});
  });

  it("số điện thoại thiếu chữ số bị từ chối", () => {
    expect(
      validatePost({
        ...validInput,
        contactType: "SĐT",
        contact: "012345678",
      }).contact,
    ).toBe("Số điện thoại gồm 10 chữ số, bắt đầu bằng 0");
  });

  it("loại liên hệ lạ bị từ chối", () => {
    expect(validatePost({ ...validInput, contactType: "Khác" }).contact).toBe(
      "Hãy chọn loại liên hệ",
    );
  });

  it("chuyển dữ liệu thô và dùng Zalo khi thiếu loại liên hệ", () => {
    const input = toPostInput({ title: "Mất ví" });
    expect(input.title).toBe("Mất ví");
    expect(input.contactType).toBe("Zalo");
    expect(input.description).toBe("");
    expect(today()).toBe("2026-11-27");
  });
});
