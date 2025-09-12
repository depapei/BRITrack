import { NextResponse } from "next/server";
import { z } from "zod";
import prisma from "@/lib/db";

// Tambahan import untuk timezone
import dayjs from "dayjs";
import utc from "dayjs/plugin/utc";
import timezone from "dayjs/plugin/timezone";

dayjs.extend(utc);
dayjs.extend(timezone);

// Schema validasi pakai Zod
export const taskSchema = z.object({
  projectId: z.number(),
  title: z.string().min(1),
  description: z.string().optional(),
  status: z.enum(["TODO", "IN_PROGRESS", "DONE"]).default("TODO"),
  startDate: z.string(), // pakai nama sesuai schema di Prisma
  dueDate: z.string(),
  estDuration: z.number().optional(),
  assigneeId: z.number().optional(),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();

    if (!body.projectId || !body.title || !body.startDate || !body.dueDate) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    // 🕒 Convert langsung ke WIB sebelum simpan
    const start = dayjs(body.startDate).tz("Asia/Jakarta").toDate();
    const due = dayjs(body.dueDate).tz("Asia/Jakarta").toDate();

    const task = await prisma.task.create({
      data: {
        projectId: body.projectId,
        title: body.title,
        description: body.description,
        status: body.status,
        startDate: start, // simpan sebagai WIB
        dueDate: due,     // simpan sebagai WIB
        estDuration: body.estDuration,
        assigneeId: body.assigneeId,
      },
    });

    return NextResponse.json(task);
  } catch (err) {
    console.error("Error creating task:", err);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}

export async function GET() {
  try {
    const tasks = await prisma.task.findMany({
      include: { assignee: true, project: true },
    });

    // Format tanggal ke WIB saat response
    const formatted = tasks.map((task) => ({
      ...task,
      startDate: dayjs(task.startDate).tz("Asia/Jakarta").format("YYYY-MM-DD HH:mm") + " WIB",
      dueDate: dayjs(task.dueDate).tz("Asia/Jakarta").format("YYYY-MM-DD HH:mm") + " WIB",
      createdAt: dayjs(task.createdAt).tz("Asia/Jakarta").format("YYYY-MM-DD HH:mm") + " WIB",
      actualStart: task.actualStart
        ? dayjs(task.actualStart).tz("Asia/Jakarta").format("YYYY-MM-DD HH:mm") + " WIB"
        : null,
      actualEnd: task.actualEnd
        ? dayjs(task.actualEnd).tz("Asia/Jakarta").format("YYYY-MM-DD HH:mm") + " WIB"
        : null,
    }));

    return NextResponse.json(formatted);
  } catch (err) {
    console.error("Error fetching tasks:", err);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}

