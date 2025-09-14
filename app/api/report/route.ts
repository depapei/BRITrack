import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const projects = await prisma.project.findMany({
    include: {
      // kalau masih mau simpan PIC utama
      owner: {
        select: { id: true, name: true, email: true },
      },
      // tambahin project members
      members: {
        include: {
          user: {
            select: { id: true, name: true, email: true },
          },
        },
      },
      tasks: {
        include: {
          assignee: {
            select: { name: true },
          },
        },
      },
    },
  });

  return NextResponse.json(projects);
}
