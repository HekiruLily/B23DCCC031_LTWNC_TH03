"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { CATEGORIES, KINDS, PLACES } from "@/data/posts";
import type { PostFormState } from "@/lib/post-validate";

interface PostFormProps {
  action: (
    previousState: PostFormState,
    formData: FormData,
  ) => Promise<PostFormState>;
}

const initialState: PostFormState = {
  errors: {},
  values: {},
};

export default function PostForm({ action }: PostFormProps) {
  const [state, formAction, pending] = useActionState(action, initialState);
  const [formKey, setFormKey] = useState(0);
  const previousState = useRef(state);

  useEffect(() => {
    if (previousState.current !== state) {
      previousState.current = state;
      setFormKey((current) => current + 1);
    }
  }, [state]);

  const error = (field: keyof PostFormState["values"]) =>
    state.errors[field] ? <p role="alert">{state.errors[field]}</p> : null;

  return (
    <section className="post-form-section">
      <h2>Đăng tin mới</h2>
      <form key={formKey} action={formAction} className="post-form">
        <label htmlFor="post-title">Tiêu đề</label>
        <input
          id="post-title"
          name="title"
          defaultValue={state.values.title ?? ""}
        />
        {error("title")}

        <label htmlFor="post-kind">Loại tin</label>
        <select
          id="post-kind"
          name="kind"
          defaultValue={state.values.kind ?? ""}
        >
          <option value="">-- Chọn --</option>
          {KINDS.map((kind) => (
            <option key={kind} value={kind}>
              {kind}
            </option>
          ))}
        </select>
        {error("kind")}

        <label htmlFor="post-category">Danh mục</label>
        <select
          id="post-category"
          name="category"
          defaultValue={state.values.category ?? ""}
        >
          <option value="">-- Chọn --</option>
          {CATEGORIES.map((category) => (
            <option key={category} value={category}>
              {category}
            </option>
          ))}
        </select>
        {error("category")}

        <label htmlFor="post-place">Địa điểm</label>
        <select
          id="post-place"
          name="place"
          defaultValue={state.values.place ?? ""}
        >
          <option value="">-- Chọn --</option>
          {PLACES.map((place) => (
            <option key={place} value={place}>
              {place}
            </option>
          ))}
        </select>
        {error("place")}

        <label htmlFor="post-date">Ngày</label>
        <input
          id="post-date"
          name="date"
          type="date"
          defaultValue={state.values.date ?? ""}
        />
        {error("date")}

        <label htmlFor="post-description">Mô tả</label>
        <textarea
          id="post-description"
          name="description"
          rows={4}
          defaultValue={state.values.description ?? ""}
        />
        {error("description")}

        <label htmlFor="post-contact-type">Loại liên hệ</label>
        <select
          id="post-contact-type"
          name="contactType"
          defaultValue={state.values.contactType ?? "Zalo"}
        >
          <option value="Zalo">Zalo</option>
          <option value="SĐT">SĐT</option>
          <option value="Email">Email</option>
        </select>
        {error("contactType")}

        <label htmlFor="post-contact">Thông tin liên hệ</label>
        <input
          id="post-contact"
          name="contact"
          defaultValue={state.values.contact ?? ""}
        />
        {error("contact")}

        <label htmlFor="post-image">Ảnh đồ vật</label>
        <input id="post-image" name="image" type="file" accept="image/*" />

        <button type="submit" disabled={pending}>
          {pending ? "Đang gửi..." : "Đăng tin"}
        </button>

        {state.message && (
          <p
            className={state.ok ? "form-success" : "form-error"}
            role="status"
          >
            {state.message}
          </p>
        )}
      </form>
    </section>
  );
}
