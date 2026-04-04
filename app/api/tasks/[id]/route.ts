// app/api/tasks/[id]/route.ts
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function PUT(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const taskId = Number(id);
  const {
    title,
    description,
    status,
    startDate,
    dueDate,
    estDuration,
    assigneeId,
    actualStart,
    actualEnd,
    actualDuration,
  } = await req.json();

  await prisma.task.update({
    where: { id: taskId },
    data: {
      title,
      description: description || null,
      status,
      startDate: new Date(startDate),
      dueDate: new Date(dueDate),
      estDuration: estDuration || null,
      assigneeId: assigneeId || null,

      // ✅ tambahan untuk actual fields
      actualStart: actualStart ? new Date(actualStart) : null,
      actualEnd: actualEnd ? new Date(actualEnd) : null,
      actualDuration: actualDuration || null,
    },
  });

  // cek due date ≤ 3 hari → bikin notifikasi (jangan diubah)
  if (status !== "DONE") {
    const task = await prisma.task.findUnique({ where: { id: taskId } });
    if (task) {
      const due = new Date(task.dueDate);
      const today = new Date();
      const diff = Math.ceil(
        (due.getTime() - today.getTime()) / (1000 * 60 * 60 * 24),
      );

      if (diff <= 3) {
        const existingNotification = await prisma.notification.findFirst({
          where: { taskId: taskId, status: "PENDING" },
        });

        if (!existingNotification) {
          await prisma.notification.create({
            data: {
              taskId: taskId,
              message: `Task "${task.title}" akan jatuh tempo dalam ${Math.max(
                diff,
                0,
              )} hari.`,
              status: "PENDING",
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
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const taskId = Number(id);
  await prisma.task.delete({ where: { id: taskId } });
  return NextResponse.json({ ok: true });
}
