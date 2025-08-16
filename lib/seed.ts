import db from "./db";
import bcrypt from "bcryptjs";

export async function ensureAdmin() {
  const admin = db
    .prepare("SELECT * FROM users WHERE email=?")
    .get("admin@britrack.local");
  if (!admin) {
    const hash = await bcrypt.hash("admin123", 10);
    db.prepare(
      "INSERT INTO users (name,email,password,role) VALUES (?,?,?,?)"
    ).run("Administrator", "admin@britrack.local", hash, "ADMIN");
    // sample member & leader
    const l = await bcrypt.hash("leader123", 10);
    const m = await bcrypt.hash("member123", 10);
    db.prepare(
      "INSERT OR IGNORE INTO users (name,email,password,role) VALUES (?,?,?,?)"
    ).run("Project Leader", "leader@britrack.local", l, "LEADER");
    db.prepare(
      "INSERT OR IGNORE INTO users (name,email,password,role) VALUES (?,?,?,?)"
    ).run("Team Member", "member@britrack.local", m, "MEMBER");
    console.log("Seeded users. admin@britrack.local / admin123");
  }
}
