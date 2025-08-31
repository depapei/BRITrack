// app/api/tasks/[id]/route.ts
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function PUT(
  req: Request,
  { params }: { params: { id: string } }
) {
  const id = Number(params.id);
  const { title, description, status, startDate, dueDate, assigneeId } =
    await req.json();

  await prisma.task.update({
    where: { id },
    data: {
      title,
      description: description || null,
      status,
      startDate: new Date(startDate),
      dueDate: new Date(dueDate),
      assigneeId: assigneeId || null,
    },
  });

  // If newly updated to not DONE and due <= 3 days → create notification if not already PENDING
  if (status !== "DONE") {
    const task = await prisma.task.findUnique({ where: { id } });
    if (task) {
      const due = new Date(task.dueDate);
      const today = new Date();
      const diff = Math.ceil(
        (due.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)
      );
      if (diff <= 3) {
        const existingNotification = await prisma.notification.findFirst({
          where: { taskId: id, status: "PENDING" },
        });
        if (!existingNotification) {
          await prisma.notification.create({
            data: {
              taskId: id,
              message: `Task "${task.title}" akan jatuh tempo dalam ${Math.max(
                diff,
                0
              )} hari.`,
            },
          });
        }
      }
    }
  }

  return NextResponse.json({ ok: true });
}

export async function DELETE(
  _: Request,
  { params }: { params: { id: string } }
) {
  const id = Number(params.id);
  await prisma.task.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
