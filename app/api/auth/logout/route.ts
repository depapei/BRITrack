import { NextResponse } from "next/server";
import { getSession, SessionData } from "@/lib/session";

export async function POST(req: Request) {
  try {
    console.log("Logout request received for:", req.url);
    const session = await getSession();
    console.log("Session before logout:", session);
    delete session.user;
    await session.save();
    console.log("Session after logout:", session);
    return NextResponse.json({ ok: true });
  } catch (error: any) {
    console.error("Logout failed - Full error:", {
      message: error.message,
      stack: error.stack,
      code: error.code,
    });
    return NextResponse.json(
      { error: "Gagal logout, coba lagi nanti" },
      { status: 500 }
    );
  }
}
