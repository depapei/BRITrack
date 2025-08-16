import { NextResponse } from "next/server";
import db from "@/lib/db";

export async function GET() {
  const rows = db
    .prepare(
      `
    SELECT n.*, t.title as task_title, t.due_date, p.name as project_name,
           u.name as assignee_name, u.email as assignee_email
    FROM notifications n
    JOIN tasks t ON t.id=n.task_id
    JOIN projects p ON p.id=t.project_id
    LEFT JOIN users u ON u.id=t.assignee_id
    ORDER BY n.created_at DESC
  `
    )
    .all();
  return NextResponse.json(rows);
}

export async function PATCH(req: Request) {
  const { id, status } = await req.json();
  db.prepare(
    "UPDATE notifications SET status=?, sent_at=CURRENT_TIMESTAMP WHERE id=?"
  ).run(status, id);
  return NextResponse.json({ ok: true });
}
