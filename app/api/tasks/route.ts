import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { taskSchema } from "@/lib/validators";

export async function GET() {
  const tasks = await prisma.task.findMany({
    include: {
      project: { select: { name: true } },
      assignee: { select: { name: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  const mapped = tasks.map((t) => ({
    id: t.id,
    title: t.title,
    startDate: t.startDate.toISOString().split("T")[0], // Only date part (e.g., "2025-08-31")
    dueDate: t.dueDate.toISOString().split("T")[0], // Only date part (e.g., "2025-08-31")
    status: t.status,
    description: t.description || "",
    project_name: t.project?.name || "Tanpa Proyek",
    ...(t.assignee && { assignee_name: t.assignee.name }),
  }));
  return NextResponse.json(mapped);
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = taskSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const {
      projectId,
      title,
      description,
      status,
      startDate,
      dueDate,
      assigneeId,
    } = parsed.data;
    const task = await prisma.task.create({
      data: {
        projectId,
        title,
        description: description || null,
        status,
        startDate: new Date(startDate), // Store as Date, API will handle format
        dueDate: new Date(dueDate), // Store as Date, API will handle format
        assigneeId: assigneeId || null,
      },
      select: { id: true },
    });

    const due = new Date(dueDate);
    const today = new Date();
    const diff = Math.ceil(
      (due.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)
    );
    if (status !== "DONE" && diff <= 3) {
      await prisma.notification.create({
        data: {
          taskId: task.id,
          message: `Task "${title}" akan jatuh tempo dalam ${Math.max(
            diff,
            0
          )} hari.`,
        },
      });
    }

    return NextResponse.json({ ok: true, id: task.id });
  } catch (error: any) {
    console.error("Error creating task:", error);
    return NextResponse.json(
      { error: error.message || "Gagal menyimpan tugas" },
      { status: 500 }
    );
  }
}
