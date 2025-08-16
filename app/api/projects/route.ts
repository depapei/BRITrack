import { NextResponse } from "next/server";
import db from "@/lib/db";
import { projectSchema } from "@/lib/validators";

export async function GET() {
  const rows = db
    .prepare(
      `
    SELECT p.*, u.name as owner_name
    FROM projects p
    JOIN users u ON u.id = p.owner_id
    ORDER BY p.created_at DESC
  `
    )
    .all();

  const stmtStats = db.prepare(`
    SELECT SUM(CASE WHEN status='DONE' THEN 1 ELSE 0 END) as done, COUNT(*) as total
    FROM tasks WHERE project_id=?
  `);

  const result = rows.map((p: any) => {
    const s = stmtStats.get(p.id) as any;
    const progress = s.total ? Math.round((s.done * 100) / s.total) : 0;
    return { ...p, progress };
  });

  return NextResponse.json(result);
}

export async function POST(req: Request) {
  const body = await req.json();
  const parsed = projectSchema.safeParse(body);
  if (!parsed.success)
    return NextResponse.json(
      { error: parsed.error.flatten() },
      { status: 400 }
    );

  const { name, description, start_date, end_date, owner_id, member_ids } =
    parsed.data;

  const info = db
    .prepare(
      `
    INSERT INTO projects (name,description,start_date,end_date,owner_id)
    VALUES (?,?,?,?,?)
  `
    )
    .run(name, description || null, start_date, end_date, owner_id);

  if (member_ids?.length) {
    const ins = db.prepare(
      "INSERT OR IGNORE INTO project_members (project_id,user_id) VALUES (?,?)"
    );
    const trx = db.transaction((ids: number[]) =>
      ids.forEach((uid) => ins.run(info.lastInsertRowid, uid))
    );
    trx(member_ids);
  }

  return NextResponse.json({ ok: true, id: Number(info.lastInsertRowid) });
}
