import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Tin của tôi",
  robots: { index: false },
};

export default function MyPostsPage() {
  return <h1>Tin của tôi</h1>;
}
