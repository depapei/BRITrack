import { NextResponse } from "next/server";
import db from "@/lib/db";
import { sendMail } from "@/lib/mailer";

export async function POST() {
  const pend = db
    .prepare(
      `
    SELECT n.id as notif_id, n.message, t.title, t.due_date, 
           COALESCE(u.email,'') as email, COALESCE(u.name,'') as uname, p.name as project
    FROM notifications n
    JOIN tasks t ON t.id=n.task_id
    JOIN projects p ON p.id=t.project_id
    LEFT JOIN users u ON u.id=t.assignee_id
    WHERE n.status='PENDING'
  `
    )
    .all();

  let sent = 0;
  for (const n of pend as any[]) {
    if (!n.email) continue;
    await sendMail(
      n.email,
      `Reminder: ${n.title} (Proyek ${n.project}) due ${n.due_date}`,
      `<p>Hai ${n.uname || "rekan"},</p>
       <p>${n.message}</p>
       <p>Proyek: <b>${n.project}</b><br/>Tugas: <b>${
        n.title
      }</b><br/>Jatuh tempo: <b>${n.due_date}</b></p>`
    );
    db.prepare(
      "UPDATE notifications SET status='SENT', sent_at=CURRENT_TIMESTAMP WHERE id=?"
    ).run(n.notif_id);
    sent++;
  }
  return NextResponse.json({ ok: true, sent });
}
