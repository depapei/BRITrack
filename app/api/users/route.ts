import { NextResponse } from "next/server";
import db from "@/lib/db";

// Ambil semua user
export async function GET() {
  try {
    const stmt = db.prepare(
      "SELECT id, name, email, role FROM users ORDER BY name ASC"
    );
    const users = stmt.all();
    return NextResponse.json(users);
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

// Tambah user baru
export async function POST(req: Request) {
  try {
    const { name, email, password, role } = await req.json();

    if (!name || !email || !password) {
      return NextResponse.json(
        { error: "Nama, email, dan password wajib diisi" },
        { status: 400 }
      );
    }

    const stmt = db.prepare(
      "INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)"
    );
    const result = stmt.run(name, email, password, role || "MEMBER");

    return NextResponse.json({
      id: result.lastInsertRowid,
      name,
      email,
      role: role || "MEMBER",
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
