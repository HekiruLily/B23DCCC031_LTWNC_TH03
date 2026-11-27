import Link from "next/link";
import { formatDate } from "@/lib/format";
import {
  getPublicPosts,
  type PostSort,
} from "@/lib/posts";
import type { Kind } from "@/types";

interface PostsSearchParams {
  q?: string | string[];
  kind?: string | string[];
  sort?: string | string[];
}

const firstValue = (value: string | string[] | undefined): string =>
  Array.isArray(value) ? (value[0] ?? "") : (value ?? "");

const parseKind = (value: string): Kind | undefined =>
  value === "Thất lạc" || value === "Nhặt được" ? value : undefined;

const parseSort = (value: string): PostSort | undefined =>
  value === "date-desc" || value === "date-asc" ? value : undefined;

const formatRenderTime = (): string =>
  new Intl.DateTimeFormat("vi-VN", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
    timeZone: "Asia/Ho_Chi_Minh",
  }).format(new Date());

export default async function PostsPage({
  searchParams,
}: {
  searchParams: Promise<PostsSearchParams>;
}) {
  const query = await searchParams;
  const q = firstValue(query.q);
  const kindValue = firstValue(query.kind);
  const sortValue = firstValue(query.sort);
  const kind = parseKind(kindValue);
  const sort = parseSort(sortValue);
  const posts = await getPublicPosts({ q, kind, sort });

  return (
    <section>
      <h1>Tin đăng</h1>

      <form action="/posts" method="get" className="filter-form">
        <label className="form-field">
          Tìm kiếm
          <input type="search" name="q" defaultValue={q} />
        </label>

        <label className="form-field">
          Loại tin
          <select name="kind" defaultValue={kindValue}>
            <option value="">Tất cả</option>
            <option value="Thất lạc">Thất lạc</option>
            <option value="Nhặt được">Nhặt được</option>
          </select>
        </label>

        <label className="form-field">
          Sắp xếp
          <select name="sort" defaultValue={sortValue}>
            <option value="">Mặc định</option>
            <option value="date-desc">Mới nhất</option>
            <option value="date-asc">Cũ nhất</option>
          </select>
        </label>

        <button type="submit">Lọc</button>
      </form>

      <p>Có {posts.length} tin đang hiển thị</p>
      <p>Render lúc: {formatRenderTime()}</p>

      {posts.length === 0 ? (
        <p>Không có tin nào phù hợp.</p>
      ) : (
        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Tiêu đề</th>
                <th>Loại tin</th>
                <th>Địa điểm</th>
                <th>Ngày</th>
              </tr>
            </thead>
            <tbody>
              {posts.map((post) => (
                <tr key={post.id}>
                  <td>
                    <Link href={`/posts/${post.id}`}>{post.title}</Link>
                  </td>
                  <td>{post.kind}</td>
                  <td>{post.place}</td>
                  <td>{formatDate(post.date)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
