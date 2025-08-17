import { NextRequest, NextResponse } from "next/server";

const protectedPaths = ["/dashboard", "/gantt"];

export function middleware(req: NextRequest) {
  const url = req.nextUrl.clone();
  if (protectedPaths.some((p) => url.pathname.startsWith(p))) {
    // cukup cek cookie nama session (isi diverifikasi di route handler)
    const has = req.cookies.get("britrack_session");
    if (!has) {
      url.pathname = "/";
      return NextResponse.redirect(url);
    }
  }
  return NextResponse.next();
}

export const config = { matcher: ["/dashboard/:path*", "/gantt/:path*"] };
