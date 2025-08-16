import { NextResponse } from "next/server";
import db from "@/lib/db";
import XLSX from "xlsx";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const month = searchParams.get("month"); // "YYYY-MM"
  const rows = db
    .prepare(
      `
    SELECT p.name as project, t.title, t.status, t.start_date, t.due_date, COALESCE(u.name,'-') as assignee
    FROM tasks t
    JOIN projects p ON p.id=t.project_id
    LEFT JOIN users u ON u.id=t.assignee_id
    WHERE strftime('%Y-%m', t.start_date) = COALESCE(?, strftime('%Y-%m','now'))
    ORDER BY p.name, t.due_date ASC
  `
    )
    .all(month);

  const wb = XLSX.utils.book_new();
  const ws = XLSX.utils.json_to_sheet(rows);
  XLSX.utils.book_append_sheet(wb, ws, "Tasks");
  const buf = XLSX.write(wb, { bookType: "xlsx", type: "buffer" });

  return new NextResponse(buf, {
    headers: {
      "Content-Type":
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": `attachment; filename="britrack_${
        month || "current"
      }.xlsx"`,
    },
  });
}
