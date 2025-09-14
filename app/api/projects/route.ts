// app/api/projects/route.ts
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { projectSchema } from "@/lib/validators";

export async function GET() {
  const projects = await prisma.project.findMany({
    include: {
      owner: { select: { id: true, name: true } }, // ✅ owner sekarang valid
      members: {
        include: {
          user: { select: { id: true, name: true } }, // ✅ tanpa image
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  const result = await Promise.all(
    projects.map(async (p) => {
      const stats = await prisma.task.groupBy({
        by: ["status"],
        where: { projectId: p.id },
        _count: { status: true },
      });
      const done = stats.find((s) => s.status === "DONE")?._count.status || 0;
      const total = stats.reduce((sum, s) => sum + (s._count.status || 0), 0);
      const progress = total ? Math.round((done * 100) / total) : 0;

      return {
        ...p,
        progress,
        owner_name: p.owner.name,
      };
    })
  );

  return NextResponse.json(result);
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = projectSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const { name, description, startDate, endDate, ownerId, member_ids } =
      parsed.data;

    const project = await prisma.project.create({
      data: {
        name,
        description: description || null,
        startDate: new Date(startDate),
        endDate: new Date(endDate),
        ownerId,
      },
      select: { id: true },
    });

    if (member_ids?.length) {
      await prisma.projectMember.createMany({
        data: member_ids.map((userId: number) => ({
          projectId: project.id,
          userId,
        })),
      });
    }

    return NextResponse.json({ ok: true, id: project.id });
  } catch (error: any) {
    console.error("Error creating project:", error);
    return NextResponse.json(
      { error: error.message || "Gagal menyimpan proyek" },
      { status: 500 }
    );
  }
}
