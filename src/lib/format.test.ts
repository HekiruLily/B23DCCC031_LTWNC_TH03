import { describe, expect, it } from "vitest";
import { formatDate } from "./format";

describe("định dạng ngày", () => {
  it("đổi ngày ISO sang định dạng ngày tháng năm Việt Nam", () => {
    expect(formatDate("2026-11-05")).toBe("05/11/2026");
  });
});
