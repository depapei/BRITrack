import { NextResponse } from "next/server";
import db from "@/lib/db";

export async function PUT(
  req: Request,
  { params }: { params: { id: string } }
) {
  const id = Number(params.id);
  const { title, description, status, start_date, due_date, assignee_id } =
    await req.json();

  db.prepare(
    `
    UPDATE tasks SET title=?, description=?, status=?, start_date=?, due_date=?, assignee_id=? WHERE id=?
  `
  ).run(
    title,
    description || null,
    status,
    start_date,
    due_date,
    assignee_id || null,
    id
  );

  // jika baru diubah bukan DONE dan due <= 3 hari → buat notif jika belum ada PENDING
  if (status !== "DONE") {
    const t = db.prepare("SELECT * FROM tasks WHERE id=?").get(id) as any;
    const due = new Date(t.due_date);
    const today = new Date();
    const diff = Math.ceil(
      (due.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)
    );
    if (diff <= 3) {
      const has = db
        .prepare(
          "SELECT id FROM notifications WHERE task_id=? AND status='PENDING'"
        )
        .get(id);
      if (!has) {
        db.prepare(
          "INSERT INTO notifications (task_id, message) VALUES (?,?)"
        ).run(
          id,
          `Task "${t.title}" akan jatuh tempo dalam ${Math.max(diff, 0)} hari.`
        );
      }
    }
  }

  return NextResponse.json({ ok: true });
}

export async function DELETE(
  _: Request,
  { params }: { params: { id: string } }
) {
  db.prepare("DELETE FROM tasks WHERE id=?").run(Number(params.id));
  return NextResponse.json({ ok: true });
}
