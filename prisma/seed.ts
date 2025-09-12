import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const email = "admin@britrack.local";
  const password = "admin123";
  const hashed = await bcrypt.hash(password, 10);

  // Upsert = create kalau belum ada, update kalau sudah ada
  const admin = await prisma.user.upsert({
    where: { email },
    update: {
      password: hashed,
      role: "ADMIN",
    },
    create: {
      name: "Administrator",
      email,
      password: hashed,
      role: "ADMIN",
    },
  });

  console.log("✅ Admin user seeded:", admin);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
