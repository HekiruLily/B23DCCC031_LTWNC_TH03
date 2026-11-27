import Link from "next/link";
import { getPublicPosts } from "@/lib/posts";

export default async function HomePage() {
  const posts = await getPublicPosts();

  return (
    <section className="hero-card">
      <p className="eyebrow">CỘNG ĐỒNG PTIT</p>
      <h1>PTIT Found – Tìm đồ thất lạc</h1>
      <p>{posts.length} tin đang hiển thị</p>
      <Link href="/posts" className="primary-link">
        Xem tất cả tin
      </Link>
    </section>
  );
}
