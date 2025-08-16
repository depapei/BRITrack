import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import db from "@/lib/db";

export async function POST(req: Request) {
  const { name, email, password } = await req.json();

  if (!name || !email || !password) {
    return NextResponse.json(
      { error: "Semua field wajib diisi" },
      { status: 400 }
    );
  }

  // Cek apakah email sudah terdaftar
  const existing = db.prepare("SELECT * FROM users WHERE email=?").get(email);
  if (existing) {
    return NextResponse.json(
      { error: "Email sudah digunakan" },
      { status: 409 }
    );
  }

  // Hash password
  const hashedPassword = await bcrypt.hash(password, 10);

  // Simpan ke DB (default role = member)
  db.prepare(
    "INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, 'MEMBER')"
  ).run(name, email, hashedPassword);

  return NextResponse.json({ ok: true, message: "Registrasi berhasil" });
}
