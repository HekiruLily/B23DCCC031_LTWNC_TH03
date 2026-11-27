import { describe, expect, it } from "vitest";
import { can, type Action } from "./permissions";
import type { Role } from "@/types";

describe("permissions", () => {
  const matrix: Array<{
    role: Role | undefined;
    allowed: Action[];
  }> = [
    { role: undefined, allowed: ["post:view"] },
    {
      role: "member",
      allowed: ["post:view", "post:create", "post:resolve"],
    },
    { role: "admin", allowed: ["post:view", "post:moderate"] },
  ];

  const actions: Action[] = [
    "post:view",
    "post:create",
    "post:resolve",
    "post:moderate",
  ];

  it.each(matrix)("applies the matrix for $role", ({ role, allowed }) => {
    for (const action of actions) {
      expect(can(role, action)).toBe(allowed.includes(action));
    }
  });
});
