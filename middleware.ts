import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { getIronSession } from "iron-session";

const sessionOptions = {
  password: process.env.SESSION_SECRET!,
  cookieName: "britrack_session",
  cookieOptions: {
    secure: process.env.NODE_ENV === "production",
  },
};

export async function middleware(req: NextRequest) {
  const res = NextResponse.next();

  // Ambil session dari cookie
  const session = await getIronSession(req, res, sessionOptions);

  // Cek jika URL mengarah ke halaman admin
  if (req.nextUrl.pathname.startsWith("/admin")) {
    if (!session.user || session.user.role !== "admin") {
      // Kalau bukan admin, lempar ke dashboard
      return NextResponse.redirect(new URL("/dashboard", req.url));
    }
  }

  return res;
}

export const config = {
  matcher: ["/admin/:path*"], // Middleware hanya aktif di halaman /admin
};
