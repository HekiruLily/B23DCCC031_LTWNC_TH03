import { CATEGORIES, KINDS, PLACES } from "@/data/posts";

export interface PostInput {
  title: string;
  kind: string;
  category: string;
  place: string;
  date: string;
  description: string;
  contactType: string;
  contact: string;
}

export type PostErrors = Partial<Record<keyof PostInput, string>>;

export interface PostFormState {
  errors: PostErrors;
  values: Partial<PostInput>;
  message?: string;
  ok?: boolean;
}

type RawPostInput = FormData | Record<string, unknown>;

const getRawValue = (
  raw: RawPostInput,
  key: keyof PostInput,
): unknown => (raw instanceof FormData ? raw.get(key) : raw[key]);

export function toPostInput(raw: RawPostInput): PostInput {
  const read = (key: keyof PostInput, fallback = ""): string => {
    const value = getRawValue(raw, key);
    return typeof value === "string" ? value : fallback;
  };

  return {
    title: read("title"),
    kind: read("kind"),
    category: read("category"),
    place: read("place"),
    date: read("date"),
    description: read("description"),
    contactType: read("contactType", "Zalo"),
    contact: read("contact"),
  };
}

export function today(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

const isValidIsoDate = (value: string): boolean => {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) {
    return false;
  }

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(year, month - 1, day);
  return (
    date.getFullYear() === year &&
    date.getMonth() === month - 1 &&
    date.getDate() === day
  );
};

export function validatePost(input: PostInput): PostErrors {
  const errors: PostErrors = {};
  const title = input.title.trim();
  const description = input.description.trim();

  if (title.length < 5) {
    errors.title = "Tiêu đề tối thiểu 5 ký tự";
  } else if (title.length > 80) {
    errors.title = "Tiêu đề tối đa 80 ký tự";
  }

  if (!KINDS.some((kind) => kind === input.kind)) {
    errors.kind = "Hãy chọn loại tin";
  }

  if (!CATEGORIES.some((category) => category === input.category)) {
    errors.category = "Hãy chọn danh mục";
  }

  if (!PLACES.some((place) => place === input.place)) {
    errors.place = "Hãy chọn địa điểm";
  }

  if (!isValidIsoDate(input.date)) {
    errors.date = "Hãy chọn ngày";
  } else if (input.date > today()) {
    errors.date = "Ngày không được ở tương lai";
  }

  if (description.length < 20) {
    errors.description = "Mô tả tối thiểu 20 ký tự";
  }

  switch (input.contactType) {
    case "Zalo":
      if (!/^0\d{9}$/.test(input.contact.trim())) {
        errors.contact = "Số Zalo gồm 10 chữ số, bắt đầu bằng 0";
      }
      break;
    case "SĐT":
      if (!/^0\d{9}$/.test(input.contact.trim())) {
        errors.contact = "Số điện thoại gồm 10 chữ số, bắt đầu bằng 0";
      }
      break;
    case "Email":
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.contact.trim())) {
        errors.contact = "Email không hợp lệ";
      }
      break;
    default:
      errors.contact = "Hãy chọn loại liên hệ";
  }

  return errors;
}
