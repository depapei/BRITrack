import { NextResponse } from "next/server";
import db from "@/lib/db";
import { taskSchema } from "@/lib/validators";

export async function GET() {
  const tasks = db
    .prepare(
      `
    SELECT t.*, p.name as project_name, u.name as assignee_name
    FROM tasks t
    JOIN projects p ON p.id=t.project_id
    LEFT JOIN users u ON u.id=t.assignee_id
    ORDER BY t.created_at DESC
  `
    )
    .all();
  return NextResponse.json(tasks);
}

export async function POST(req: Request) {
  const body = await req.json();
  const parsed = taskSchema.safeParse(body);
  if (!parsed.success)
    return NextResponse.json(
      { error: parsed.error.flatten() },
      { status: 400 }
    );

  const {
    project_id,
    title,
    description,
    status,
    start_date,
    due_date,
    assignee_id,
  } = parsed.data;
  const r = db
    .prepare(
      `
    INSERT INTO tasks (project_id,title,description,status,start_date,due_date,assignee_id)
    VALUES (?,?,?,?,?,?,?)
  `
    )
    .run(
      project_id,
      title,
      description || null,
      status,
      start_date,
      due_date,
      assignee_id || null
    );

  // auto create notification if due in <= 3 days (and not done)
  const due = new Date(due_date);
  const today = new Date();
  const diff = Math.ceil(
    (due.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)
  );
  if (status !== "DONE" && diff <= 3) {
    db.prepare("INSERT INTO notifications (task_id, message) VALUES (?,?)").run(
      r.lastInsertRowid,
      `Task "${title}" akan jatuh tempo dalam ${Math.max(diff, 0)} hari.`
    );
  }

  return NextResponse.json({ ok: true, id: Number(r.lastInsertRowid) });
}
