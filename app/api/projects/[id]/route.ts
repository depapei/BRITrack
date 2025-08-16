import { NextResponse } from "next/server";
import db from "@/lib/db";

export async function GET(_: Request, { params }: { params: { id: string } }) {
  const id = Number(params.id);
  const proj = db.prepare("SELECT * FROM projects WHERE id=?").get(id);
  if (!proj) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const members = db
    .prepare(
      `
    SELECT u.id,u.name,u.email,u.role
    FROM project_members pm JOIN users u ON u.id=pm.user_id
    WHERE pm.project_id=?
  `
    )
    .all(id);
  const tasks = db
    .prepare("SELECT * FROM tasks WHERE project_id=? ORDER BY created_at DESC")
    .all(id);
  return NextResponse.json({ ...proj, members, tasks });
}

export async function PUT(
  req: Request,
  { params }: { params: { id: string } }
) {
  const id = Number(params.id);
  const { name, description, start_date, end_date } = await req.json();
  db.prepare(
    "UPDATE projects SET name=?, description=?, start_date=?, end_date=? WHERE id=?"
  ).run(name, description || null, start_date, end_date, id);
  return NextResponse.json({ ok: true });
}

export async function DELETE(
  _: Request,
  { params }: { params: { id: string } }
) {
  db.prepare("DELETE FROM projects WHERE id=?").run(Number(params.id));
  return NextResponse.json({ ok: true });
}
