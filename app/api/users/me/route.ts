// api/me/route.ts
import { NextResponse } from "next/server";
import db from "@/lib/db";
import { getSession } from "@/lib/session";

export async function GET() {
  try {
    const session = await getSession();
    console.log("SESSION USER:", session.user); // 👈 cek isinya

    if (!session?.user) {
      return NextResponse.json({ error: "Not logged in" }, { status: 401 });
    }

    const stmt = db.prepare(
      "SELECT id, name, email, role FROM users WHERE id = ?"
    );
    const user = stmt.get(session.user.id);

    console.log("DB USER:", user); // 👈 cek hasil query

    if (!user) {
      return NextResponse.json(
        { error: "User not found in DB" },
        { status: 404 }
      );
    }

    return NextResponse.json(user);
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

