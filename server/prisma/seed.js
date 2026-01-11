import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcrypt";

const prisma = new PrismaClient();

async function hashPassword(password) {
  return bcrypt.hash(password, 10);
}

async function main() {
  // Create Store
  const store = await prisma.store.upsert({
    where: { email: "store@example.com" },
    update: {},
    create: {
      name: "Sample Store One",
      email: "store@example.com",
      address: "123 Sample Street, Sample City"
    }
  });

  // Admin
  const adminPassword = await hashPassword("Admin@123");
  await prisma.user.upsert({
    where: { email: "admin@example.com" },
    update: {},
    create: {
      name: "This Is The Admin User Name Demo",
      email: "admin@example.com",
      address: "Admin Address",
      passwordHash: adminPassword,
      role: "ADMIN"
    }
  });

  // Owner
  const ownerPassword = await hashPassword("Owner@123");
  await prisma.user.upsert({
    where: { email: "owner@example.com" },
    update: { storeId: store.id },
    create: {
      name: "This Is The Store Owner Name Demo",
      email: "owner@example.com",
      address: "Owner Address",
      passwordHash: ownerPassword,
      role: "OWNER",
      storeId: store.id
    }
  });

  // Normal User
  const userPassword = await hashPassword("User@1234");
  await prisma.user.upsert({
    where: { email: "user@example.com" },
    update: {},
    create: {
      name: "This Is The Normal User Name Demo",
      email: "user@example.com",
      address: "User Address",
      passwordHash: userPassword,
      role: "USER"
    }
  });

  console.log("✅ Seed completed successfully");
  console.log("Admin  → admin@example.com / Admin@123");
  console.log("Owner  → owner@example.com / Owner@123");
  console.log("User   → user@example.com / User@1234");
}

main()
  .catch(e => {
    console.error("❌ Seed error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
