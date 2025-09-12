import { NextResponse } from "next/server";
import prisma from "@/lib/db"; // pastikan ini prisma client

export async function GET() {
  try {
    const rows = await prisma.notification.findMany({
      orderBy: { createdAt: "desc" },
      include: {
        task: {
          include: {
            project: true,
            assignee: true,
          },
        },
      },
    });

    // Map hasil biar mirip versi SQL kamu
    const mapped = rows.map((n) => ({
      id: n.id,
      message: n.message,
      status: n.status,
      createdAt: n.createdAt,
      sentAt: n.sentAt,
      task_title: n.task.title,
      due_date: n.task.dueDate,
      project_name: n.task.project.name,
      assignee_name: n.task.assignee?.name || null,
      assignee_email: n.task.assignee?.email || null,
    }));

    return NextResponse.json(mapped);
  } catch (err) {
    console.error("Error fetching notifications:", err);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}

export async function PATCH(req: Request) {
  try {
    const { id, status } = await req.json();

    await prisma.notification.update({
      where: { id },
      data: { status, sentAt: new Date() },
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Error updating notification:", err);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}
