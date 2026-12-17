import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";
import "dotenv/config";

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log("Seeding data into Supabase...");

  // 1. Seed Admin User
  const adminUser = await prisma.user.upsert({
    where: { email: "admin@bimbel.id" },
    update: {
      passwordHash: "admin123",
      name: "Admin Utama",
    },
    create: {
      email: "admin@bimbel.id",
      name: "Admin Utama",
      passwordHash: "admin123",
      role: "ADMIN",
    },
  });
  console.log("Admin User created:", adminUser.email);

  // 2. Seed Branches
  const branchesData = [
    {
      code: "CBG-001",
      name: "Cabang Patemon",
      address: "Jl. Patemon Raya No. 12, Gunungpati",
      phone: "081234567810",
      isActive: true,
    },
    {
      code: "CBG-002",
      name: "Cabang Nongkosawit",
      address: "Jl. Nongkosawit No. 45, Gunungpati",
      phone: "081234567820",
      isActive: true,
    },
    {
      code: "CBG-003",
      name: "Cabang Ngijo",
      address: "Jl. Raya Ngijo No. 8, Gunungpati",
      phone: "081234567830",
      isActive: true,
    },
    {
      code: "CBG-004",
      name: "Cabang Banjarejo",
      address: "Jl. Banjarejo Asri No. 19, Gunungpati",
      phone: "081234567840",
      isActive: true,
    },
    {
      code: "CBG-005",
      name: "Cabang Kaligetas",
      address: "Jl. Kaligetas Indah No. 5, Mijen",
      phone: "081234567850",
      isActive: true,
    },
  ];

  for (const b of branchesData) {
    await prisma.branch.upsert({
      where: { code: b.code },
      update: b,
      create: b,
    });
  }
  console.log("5 Branches successfully seeded.");

  // 3. Seed Honor Rate Configs
  const honorRateConfigs = [
    { gradeLevel: "SD", rate: 18000 },
    { gradeLevel: "SMP", rate: 20000 },
    { gradeLevel: "SMA", rate: 22000 },
  ];
  for (const h of honorRateConfigs) {
    await prisma.honorRateConfig.upsert({
      where: { gradeLevel: h.gradeLevel },
      update: { rate: h.rate },
      create: h,
    });
  }
  console.log("Honor Rate Configs successfully seeded.");

  // 4. Seed CMS Settings
  await prisma.settingCMS.upsert({
    where: { id: "default-settings" },
    update: {},
    create: {
      id: "default-settings",
      lesName: "Presensi AHE",
      lesTagline: "Sistem Presensi Tentor AHE",
      accentColor: "blue", 
      themeMode: "light",
      lateToleranceMinutes: 15,
    },
  });
  console.log("CMS Settings seeded.");

  console.log("Seeding finished successfully!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
