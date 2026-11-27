"use client";

import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { useActionState, useEffect, useRef } from "react";
import { login, type LoginState } from "./actions";

const initialState: LoginState = {};

export default function LoginForm({ callbackUrl }: { callbackUrl: string }) {
  const [state, formAction, pending] = useActionState(login, initialState);
  const { update } = useSession();
  const router = useRouter();
  const isNavigating = useRef(false);

  useEffect(() => {
    if (!state.redirectTo || isNavigating.current) {
      return;
    }

    isNavigating.current = true;
    const destination = state.redirectTo;

    void update()
      .then((session) => {
        if (session) {
          router.replace(destination);
          return;
        }

        window.location.assign(destination);
      })
      .catch(() => {
        window.location.assign(destination);
      });
  }, [router, state.redirectTo, update]);

  return (
    <form action={formAction} className="login-form">
      <input type="hidden" name="redirectTo" value={callbackUrl} />

      <label htmlFor="email">Email</label>
      <input id="email" name="email" type="email" required />

      <label htmlFor="password">Mật khẩu</label>
      <input id="password" name="password" type="password" required />

      <button type="submit" disabled={pending}>
        {pending ? "Đang đăng nhập..." : "Đăng nhập"}
      </button>

      {state.error && (
        <p className="form-error" role="alert" aria-live="polite">
          {state.error}
        </p>
      )}
    </form>
  );
}
