import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { dedupeAttendances } from "@/lib/attendance-dedupe";

export const dynamic = "force-dynamic";
export const revalidate = 0;

async function getHonorConfigs(): Promise<{
  map: Record<string, number>;
  gradeLevels: string[];
}> {
  const configs = await prisma.honorRateConfig.findMany({
    orderBy: [{ createdAt: "asc" }, { gradeLevel: "asc" }],
  });
  const map: Record<string, number> = {};
  const gradeLevels: string[] = [];
  configs.forEach((c) => {
    map[c.gradeLevel] = c.rate;
    gradeLevels.push(c.gradeLevel);
  });
  return { map, gradeLevels };
}

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const month = searchParams.get("month"); // "YYYY-MM"

    const selectedMonth =
      month ||
      `${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, "0")}`;

    let dateStart: Date | undefined;
    let dateEnd: Date | undefined;
    if (month) {
      const [year, mon] = month.split("-").map(Number);
      dateStart = new Date(year, mon - 1, 1);
      dateEnd = new Date(year, mon, 0, 23, 59, 59, 999);
    }

    const { map: honorRates, gradeLevels: configuredLevels } = await getHonorConfigs();

    // Fetch tutors with their attendance sessions in the period
    const tutors = await prisma.tutor.findMany({
      where: { status: "ACTIVE" },
      orderBy: { name: "asc" },
    });

    const rawSessions = await prisma.tutorAttendance.findMany({
      where: {
        status: "HADIR",
        ...(dateStart && dateEnd
          ? { date: { gte: dateStart, lte: dateEnd } }
          : {}),
      },
      select: {
        tutorId: true,
        branchId: true,
        date: true,
        timeIn: true,
        gradeLevel: true,
        teachingHours: true,
      },
      orderBy: { createdAt: "desc" },
    });

    const sessions = dedupeAttendances(rawSessions);

    // Get saved honor payment statuses for this month
    const savedPayments = await prisma.honorPayment.findMany({
      where: { month: selectedMonth },
    });
    const paymentStatusMap = new Map(savedPayments.map((p) => [p.tutorId, p.status]));

    const rateKeyLookup = new Map<string, string>();
    for (const lvl of configuredLevels) {
      rateKeyLookup.set(lvl.toUpperCase(), lvl);
    }

    const activeLevelsSet = new Set<string>(configuredLevels);

    // Aggregate per tutor dynamically by gradeLevel
    const tutorSessionMap: Record<
      string,
      { byGrade: Record<string, number>; total: number }
    > = {};

    for (const s of sessions) {
      if (!tutorSessionMap[s.tutorId]) {
        tutorSessionMap[s.tutorId] = { byGrade: {}, total: 0 };
      }
      const m = tutorSessionMap[s.tutorId];
      const rawGrade = (s.gradeLevel || configuredLevels[0] || "SMA").trim();
      const canonicalGrade =
        rateKeyLookup.get(rawGrade.toUpperCase()) || rawGrade;

      activeLevelsSet.add(canonicalGrade);
      m.byGrade[canonicalGrade] = (m.byGrade[canonicalGrade] || 0) + 1;
      m.total++;
    }

    const allGradeLevels = Array.from(activeLevelsSet);

    const result = tutors.map((t) => {
      const m = tutorSessionMap[t.id] || { byGrade: {}, total: 0 };
      let totalHonor = 0;
      const sessionsByGrade: Record<string, number> = {};

      for (const lvl of allGradeLevels) {
        const count = m.byGrade[lvl] || 0;
        sessionsByGrade[lvl] = count;
        totalHonor += count * (honorRates[lvl] ?? 0);
      }

      const currentStatus =
        (paymentStatusMap.get(t.id) as "LUNAS" | "PENDING") || "PENDING";

      return {
        id: t.id,
        tutorName: t.name,
        specialization: t.specialization || "-",
        sessionsByGrade,
        sessionsSD: sessionsByGrade.SD || 0,
        sessionsSMP: sessionsByGrade.SMP || 0,
        sessionsSMA: sessionsByGrade.SMA || 0,
        totalSessions: m.total,
        totalHonor,
        status: currentStatus,
        rates: honorRates,
      };
    });

    return NextResponse.json({
      success: true,
      data: result,
      gradeLevels: allGradeLevels,
    });
  } catch (error) {
    console.error("Report keuangan error:", error);
    return NextResponse.json(
      { success: false, data: [], error: String(error) },
      { status: 500 }
    );
  }
}

// POST endpoint to update payment status (Honor)
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { id, month, status } = body;

    if (!id || !month || !status) {
      return NextResponse.json(
        { success: false, error: "Parameter id, month, status wajib diisi" },
        { status: 400 }
      );
    }

    const updated = await prisma.honorPayment.upsert({
      where: {
        tutorId_month: {
          tutorId: id,
          month: month,
        },
      },
      update: {
        status: status,
        paidAt: status === "LUNAS" ? new Date() : null,
      },
      create: {
        tutorId: id,
        month: month,
        status: status,
        paidAt: status === "LUNAS" ? new Date() : null,
      },
    });
    return NextResponse.json({ success: true, data: updated });
  } catch (error) {
    console.error("Update payment status error:", error);
    return NextResponse.json(
      { success: false, error: String(error) },
      { status: 500 }
    );
  }
}
