import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { formatDate } from "@/lib/format";
import { getPublicPostById, getPublicPosts } from "@/lib/posts";

export const revalidate = 30;

interface PostPageProps {
  params: Promise<{ id: string }>;
}

const formatUpdatedTime = (): string =>
  new Intl.DateTimeFormat("vi-VN", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
    timeZone: "Asia/Ho_Chi_Minh",
  }).format(new Date());

export async function generateStaticParams(): Promise<Array<{ id: string }>> {
  const posts = await getPublicPosts();
  return posts.slice(0, 10).map((post) => ({ id: String(post.id) }));
}

export async function generateMetadata({
  params,
}: PostPageProps): Promise<Metadata> {
  const { id } = await params;
  const post = await getPublicPostById(Number(id));

  if (!post) {
    notFound();
  }

  const title = `${post.title} – ${post.place}`;
  return {
    title,
    description: post.description,
    openGraph: {
      title,
      description: post.description,
    },
  };
}

export default async function PostDetailPage({ params }: PostPageProps) {
  const { id } = await params;
  const post = await getPublicPostById(Number(id));

  if (!post) {
    notFound();
  }

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Trang chủ",
        item: "/",
      },
      {
        "@type": "ListItem",
        position: 2,
        name: "Tin đăng",
        item: "/posts",
      },
      {
        "@type": "ListItem",
        position: 3,
        name: post.title,
        item: `/posts/${post.id}`,
      },
    ],
  };

  return (
    <article className="post-detail">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <h1>{post.title}</h1>
      {post.imageUrl && (
        <Image
          src={post.imageUrl}
          width={640}
          height={480}
          alt={`Ảnh đồ vật: ${post.title}`}
          className="post-image"
          unoptimized
        />
      )}
      <p>Loại tin: {post.kind}</p>
      <p>Danh mục: {post.category}</p>
      <p>Địa điểm: {post.place}</p>
      <p>Ngày: {formatDate(post.date)}</p>
      <p>Người đăng: {post.authorEmail}</p>
      <section className="post-description">
        <h2>Mô tả</h2>
        <p>{post.description}</p>
      </section>
      <p>Cập nhật lúc: {formatUpdatedTime()}</p>
    </article>
  );
}
