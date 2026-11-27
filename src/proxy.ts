import { NextResponse } from "next/server";
import { auth } from "@/auth";

export default auth((request) => {
  const { pathname } = request.nextUrl;

  if (!request.auth?.user) {
    const loginUrl = new URL("/login", request.nextUrl);
    loginUrl.searchParams.set("callbackUrl", pathname);
    return NextResponse.redirect(loginUrl);
  }

  if (pathname.startsWith("/admin") && request.auth.user.role !== "admin") {
    return NextResponse.redirect(new URL("/forbidden", request.nextUrl));
  }

  return NextResponse.next();
});

export const config = {
  matcher: ["/my-posts/:path*", "/admin/:path*"],
};
