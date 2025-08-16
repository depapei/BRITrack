import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import db from "@/lib/db";
import { getSession } from "@/lib/session";

export async function POST(req: Request) {
  const { email, password } = await req.json();
  const user = db.prepare("SELECT * FROM users WHERE email=?").get(email);
  if (!user)
    return NextResponse.json({ error: "User not found" }, { status: 404 });

  const ok = await bcrypt.compare(password, user.password);
  if (!ok)
    return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });

  const session = await getSession();
  session.user = {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
  };
  await session.save();
  return NextResponse.json({ ok: true, user: session.user });
}
