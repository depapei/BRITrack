import { NextResponse } from "next/server";
import db from "@/lib/db";
import PDFDocument from "pdfkit";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const month = searchParams.get("month");

  const rows = db
    .prepare(
      `
    SELECT p.name as project, t.title, t.status, t.start_date, t.due_date
    FROM tasks t JOIN projects p ON p.id=t.project_id
    WHERE strftime('%Y-%m', t.start_date) = COALESCE(?, strftime('%Y-%m','now'))
    ORDER BY p.name, t.due_date ASC
  `
    )
    .all(month);

  const doc = new PDFDocument({ margin: 36 });
  const chunks: Buffer[] = [];
  doc.on("data", (c) => chunks.push(c));

  doc
    .fontSize(16)
    .text(
      `${process.env.NEXT_PUBLIC_APP_NAME} — Laporan Bulanan (${
        month || "current"
      })`
    );
  doc.moveDown();
  rows.forEach((r: any, i: number) => {
    doc
      .fontSize(11)
      .text(
        `${i + 1}. [${r.project}] ${r.title} — ${r.status} (${r.start_date} → ${
          r.due_date
        })`
      );
  });
  doc.end();
  await new Promise<void>((res) => doc.on("end", () => res()));

  return new NextResponse(Buffer.concat(chunks), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="britrack_${
        month || "current"
      }.pdf"`,
    },
  });
}
