import { NextResponse } from "next/server";
import prisma from "@/lib/db";
import { sendMail } from "@/lib/mailer";

export async function POST() {
  try {
    const pend = await prisma.notification.findMany({
      where: { status: "PENDING" },
      include: {
        task: {
          include: {
            project: true,
            assignee: true,
          },
        },
      },
    });

    let sent = 0;
    for (const n of pend) {
      if (!n.task.assignee?.email) continue;

      await sendMail(
        n.task.assignee.email,
        `Reminder: ${n.task.title} (Proyek ${n.task.project.name}) due ${n.task.dueDate}`,
        `<p>Hai ${n.task.assignee.name || "rekan"},</p>
         <p>${n.message}</p>
         <p>Proyek: <b>${n.task.project.name}</b><br/>
            Tugas: <b>${n.task.title}</b><br/>
            Jatuh tempo: <b>${n.task.dueDate}</b></p>`
      );

      await prisma.notification.update({
        where: { id: n.id },
        data: { status: "SENT", sentAt: new Date() },
      });

      sent++;
    }

    return NextResponse.json({ ok: true, sent });
  } catch (err) {
    console.error("Error sending notifications:", err);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}
