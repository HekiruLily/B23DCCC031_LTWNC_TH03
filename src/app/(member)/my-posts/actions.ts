"use server";

import { revalidatePath } from "next/cache";
import { auth } from "@/auth";
import { can } from "@/lib/permissions";
import { resolvePost, submitPost } from "@/lib/my-posts";
import {
  toPostInput,
  validatePost,
  type PostFormState,
} from "@/lib/post-validate";

export async function createPostAction(
  _previousState: PostFormState,
  formData: FormData,
): Promise<PostFormState> {
  const input = toPostInput(formData);
  const session = await auth();
  const email = session?.user.email;

  if (!email || !can(session.user.role, "post:create")) {
    return {
      errors: {},
      values: input,
      message: "Không có quyền",
    };
  }

  const errors = validatePost(input);
  if (Object.keys(errors).length > 0) {
    return { errors, values: input };
  }

  const image = formData.get("image");
  let imageUrl: string | undefined;
  if (image instanceof File && image.size > 0) {
    if (!image.type.startsWith("image/")) {
      return {
        errors: {},
        values: input,
        message: "Tệp đính kèm phải là hình ảnh",
      };
    }

    const base64 = Buffer.from(await image.arrayBuffer()).toString("base64");
    imageUrl = `data:${image.type};base64,${base64}`;
  }

  submitPost(email, input, imageUrl);
  revalidatePath("/my-posts");
  return {
    errors: {},
    values: {},
    message: "Đã gửi tin, chờ kiểm duyệt",
    ok: true,
  };
}

export async function resolvePostAction(id: number): Promise<void> {
  const session = await auth();
  const email = session?.user.email;

  if (!email || !can(session.user.role, "post:resolve")) {
    throw new Error("Không có quyền");
  }

  const result = resolvePost(email, id);
  if (result === "forbidden") {
    throw new Error("Không có quyền");
  }
  if (result === "not-found") {
    throw new Error("Không tìm thấy tin đăng");
  }
  if (result === "not-approved") {
    throw new Error("Tin đăng chưa được duyệt");
  }

  revalidatePath("/my-posts");
  revalidatePath("/posts");
  revalidatePath("/");
  revalidatePath(`/posts/${id}`);
  revalidatePath("/sitemap.xml");
}
