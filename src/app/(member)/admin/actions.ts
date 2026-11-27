"use server";

import { revalidatePath } from "next/cache";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import { can } from "@/lib/permissions";

type ModerationStatus = "approved" | "hidden";

export async function moderatePost(
  id: number,
  status: ModerationStatus,
): Promise<void> {
  const session = await auth();

  if (!can(session?.user.role, "post:moderate")) {
    throw new Error("Không có quyền");
  }

  if (status !== "approved" && status !== "hidden") {
    throw new Error("Trạng thái kiểm duyệt không hợp lệ");
  }

  const post = db.posts.find(
    (candidate) => candidate.id === id && candidate.status === "pending",
  );

  if (!post) {
    return;
  }

  post.status = status;

  revalidatePath("/admin");
  revalidatePath("/posts");
  revalidatePath("/");
  revalidatePath(`/posts/${id}`);
  revalidatePath("/sitemap.xml");
}
