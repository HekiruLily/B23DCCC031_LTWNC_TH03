import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Không có quyền truy cập",
  robots: { index: false },
};

export default function ForbiddenPage() {
  return <h1>Bạn không có quyền truy cập trang này</h1>;
}
