"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession } from "next-auth/react";
import { useEffect, useRef } from "react";
import { logout } from "@/app/login/actions";

export default function Header() {
  const { data: session, status, update } = useSession();
  const pathname = usePathname();
  const lastPathname = useRef(pathname);

  useEffect(() => {
    if (lastPathname.current === pathname) {
      return;
    }

    lastPathname.current = pathname;
    void update();
  }, [pathname, update]);

  return (
    <header className="site-header">
      <nav aria-label="Điều hướng chính" className="site-nav">
        <Link href="/" className="site-brand" aria-label="PTIT Found">
          <span className="brand-mark" aria-hidden="true">
            PF
          </span>
          <span>PTIT Found</span>
        </Link>
        <Link href="/">Trang chủ</Link>
        <Link href="/posts">Tin đăng</Link>

        <span className="nav-session">
          {status === "unauthenticated" && <Link href="/login">Đăng nhập</Link>}

          {status === "authenticated" && session.user && (
            <>
              <span>
                Xin chào, {session.user.name} ({session.user.role})
              </span>
              <Link href="/my-posts">Tin của tôi</Link>
              {session.user.role === "admin" && (
                <Link href="/admin">Quản trị</Link>
              )}
              <form action={logout}>
                <button type="submit" className="link-button">
                  Đăng xuất
                </button>
              </form>
            </>
          )}
        </span>
      </nav>
    </header>
  );
}
