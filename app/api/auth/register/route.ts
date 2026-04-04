import { prisma } from "@/lib/prisma";
import { registerSchema } from "@/lib/validators";
import { hash } from "bcryptjs";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const body = await req.json();

    // 1. Validasi Schema
    const parsed = registerSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.flatten() },
        { status: 400 },
      );
    }

    const { name, email, password, role } = parsed.data;

    // 2. Cek apakah email sudah terdaftar (Opsional tapi disarankan)
    const existingUser = await prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      return NextResponse.json(
        { error: "Email sudah terdaftar" },
        { status: 400 },
      );
    }

    // 3. Hash password
    const hashed = await hash(password, 10);

    // 4. Insert data menggunakan Prisma
    const newUser = await prisma.user.create({
      data: {
        name,
        email,
        password: hashed,
        role: role || "MEMBER", // Pastikan enum "MEMBER" ada di schema.prisma
      },
    });

    return NextResponse.json(
      { ok: true, user: { id: newUser.id } },
      { status: 201 },
    );
  } catch (e: any) {
    // Menangani error dari Prisma atau lainnya
    return NextResponse.json(
      { error: e.message || "Terjadi kesalahan pada server" },
      { status: 500 },
    );
  }
}
