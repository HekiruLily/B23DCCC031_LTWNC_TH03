import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import { formatDate } from "@/lib/format";
import { can } from "@/lib/permissions";
import { moderatePost } from "./actions";

export const metadata: Metadata = {
  title: "Kiểm duyệt tin đăng",
  robots: { index: false },
};

export default async function AdminPage() {
  const session = await auth();

  if (!can(session?.user.role, "post:moderate")) {
    redirect("/forbidden");
  }

  const pendingPosts = db.posts.filter((post) => post.status === "pending");
  const approvedCount = db.posts.filter(
    (post) => post.status === "approved" && !post.resolved,
  ).length;
  const hiddenCount = db.posts.filter((post) => post.status === "hidden").length;

  return (
    <section>
      <h1>Kiểm duyệt tin đăng</h1>
      <p>
        Chờ duyệt: {pendingPosts.length} | Đang hiển thị: {approvedCount} | Đã
        ẩn: {hiddenCount}
      </p>

      <div className="table-wrapper">
        <table>
          <thead>
            <tr>
              <th>Tiêu đề</th>
              <th>Ngày</th>
              <th>Email người đăng</th>
              <th>Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {pendingPosts.map((post) => (
              <tr key={post.id}>
                <td>{post.title}</td>
                <td>{formatDate(post.date)}</td>
                <td>{post.authorEmail}</td>
                <td>
                  <div className="moderation-actions">
                    <form action={moderatePost.bind(null, post.id, "approved")}>
                      <button type="submit">Duyệt</button>
                    </form>
                    <form action={moderatePost.bind(null, post.id, "hidden")}>
                      <button type="submit" className="secondary-button">
                        Ẩn
                      </button>
                    </form>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
