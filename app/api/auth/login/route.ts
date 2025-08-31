import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { getSession, SessionData } from "@/lib/session";

export async function POST(req: Request) {
  try {
    const { email, password } = await req.json();

    // Cari user pakai Prisma
    const user = await prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    // Cek password
    const isValid = await bcrypt.compare(password, user.password);
    if (!isValid) {
      return NextResponse.json(
        { error: "Invalid credentials" },
        { status: 401 }
      );
    }

    // Simpan session
    const session = await getSession();
    session.user = {
      id: user.id,
      name: user.name || "", // Handle null name
      email: user.email,
      role: user.role as "ADMIN" | "LEADER" | "MEMBER",
    };
    await session.save(); // This should now work with the updated getSession

    return NextResponse.json({ ok: true, user: session.user });
  } catch (err) {
    console.error(err);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
