import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import PostForm from "@/components/PostForm";
import { formatDate } from "@/lib/format";
import { listMine, parseStatus } from "@/lib/my-posts";
import type { Post } from "@/types";
import { createPostAction, resolvePostAction } from "./actions";

export const metadata: Metadata = {
  title: "Tin của tôi",
  robots: { index: false },
};

interface MyPostsSearchParams {
  status?: string | string[];
  limit?: string | string[];
}

const firstValue = (value: string | string[] | undefined): string =>
  Array.isArray(value) ? (value[0] ?? "") : (value ?? "");

const parseLimit = (value: string): number => {
  const parsed = Number(value);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : 8;
};

const displayStatus = (post: Post): string => {
  if (post.resolved) {
    return "Đã nhận lại";
  }

  const labels = {
    pending: "Chờ duyệt",
    approved: "Đang hiển thị",
    hidden: "Đã ẩn",
  };
  return labels[post.status];
};

export default async function MyPostsPage({
  searchParams,
}: {
  searchParams: Promise<MyPostsSearchParams>;
}) {
  const session = await auth();
  const email = session?.user.email;

  if (!email) {
    redirect("/login?callbackUrl=%2Fmy-posts");
  }

  const query = await searchParams;
  const statusValue = firstValue(query.status);
  const status = parseStatus(statusValue);
  const limit = parseLimit(firstValue(query.limit));
  const result = listMine(email, status, 0, limit);
  const moreQuery = new URLSearchParams();
  if (status) {
    moreQuery.set("status", status);
  }
  moreQuery.set("limit", String(limit + 8));

  return (
    <section>
      <h1>Tin đăng của tôi</h1>
      <PostForm action={createPostAction} />

      <form action="/my-posts" method="get" className="mine-filter-form">
        <label htmlFor="mine-status">Trạng thái</label>
        <select id="mine-status" name="status" defaultValue={status ?? ""}>
          <option value="">Tất cả</option>
          <option value="pending">Chờ duyệt</option>
          <option value="approved">Đang hiển thị</option>
          <option value="hidden">Đã ẩn</option>
        </select>
        <button type="submit">Lọc</button>
      </form>

      <p>
        Hiển thị {result.items.length} / {result.total} tin
      </p>

      <div className="table-wrapper">
        <table>
          <thead>
            <tr>
              <th>Tiêu đề</th>
              <th>Ngày</th>
              <th>Trạng thái</th>
              <th>Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {result.items.map((post) => (
              <tr key={post.id}>
                <td>{post.title}</td>
                <td>{formatDate(post.date)}</td>
                <td>{displayStatus(post)}</td>
                <td>
                  {post.status === "approved" && !post.resolved ? (
                    <form action={resolvePostAction.bind(null, post.id)}>
                      <button type="submit">Đánh dấu đã nhận lại</button>
                    </form>
                  ) : (
                    "—"
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="load-more">
        {result.nextCursor !== null ? (
          <Link href={`/my-posts?${moreQuery.toString()}`}>Xem thêm</Link>
        ) : (
          <p>Đã hiển thị hết tin</p>
        )}
      </div>
    </section>
  );
}
