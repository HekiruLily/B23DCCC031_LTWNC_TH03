import { ImageResponse } from "next/og";
import { getPublicPostById } from "@/lib/posts";

export const alt = "Chi tiết tin đăng trên PTIT Found";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";
export const revalidate = 30;

export default async function OpenGraphImage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const post = await getPublicPostById(Number(id));

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: "80px",
          background: "linear-gradient(135deg, #8b0000, #c62828)",
          color: "white",
        }}
      >
        <div style={{ display: "flex", fontSize: 36, marginBottom: 32 }}>
          PTIT Found
        </div>
        <div
          style={{
            display: "flex",
            fontSize: 64,
            fontWeight: 700,
            lineHeight: 1.15,
          }}
        >
          {post?.title ?? "Không tìm thấy tin đăng"}
        </div>
        {post && (
          <div style={{ display: "flex", fontSize: 32, marginTop: 36 }}>
            {post.kind} · {post.place} · {post.date}
          </div>
        )}
      </div>
    ),
    size,
  );
}
