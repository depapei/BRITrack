import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import db from "@/lib/db";
import { registerSchema } from "@/lib/validators";

export async function POST(req: Request) {
  const body = await req.json();
  const parsed = registerSchema.safeParse(body);
  if (!parsed.success)
    return NextResponse.json(
      { error: parsed.error.flatten() },
      { status: 400 }
    );

  const { name, email, password, role } = parsed.data;
  try {
    const hashed = await bcrypt.hash(password, 10);
    db.prepare(
      "INSERT INTO users (name,email,password,role) VALUES (?,?,?,?)"
    ).run(name, email, hashed, role || "MEMBER");
    return NextResponse.json({ ok: true });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 400 });
  }
}
