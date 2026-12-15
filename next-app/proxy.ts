import { NextRequest, NextResponse } from "next/server";
import { ADMIN_COOKIE_NAME, verifyAdminToken } from "@/utility/adminsession";

export function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;

  
  const token = req.cookies.get(ADMIN_COOKIE_NAME)?.value;
  const session = token ? verifyAdminToken(token) : null;
  
  if(pathname === "/admin/login" && session){
    return NextResponse.redirect(new URL('/admin', req.url));
  }

  if (pathname === "/admin/login" || pathname.startsWith("/admin/login/") || pathname === "/api/admin/login" || pathname.startsWith("/api/admin/login/")) {
    return NextResponse.next();
  }

  if (session) {
    return NextResponse.next();
  }

  const url = req.nextUrl.clone();
  url.pathname = "/admin-error";
  return NextResponse.rewrite(url, { status: 403 });
}

export const config = {
  matcher: ["/admin/:path*", "/api/admin/:path*"],
};
