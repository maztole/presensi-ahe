import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { dedupeAttendances } from "@/lib/attendance-dedupe";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const month = searchParams.get("month"); // "YYYY-MM"
    const search = searchParams.get("search") || "";

    const now = new Date();
    const [year, mon] = month
      ? month.split("-").map(Number)
      : [now.getFullYear(), now.getMonth() + 1];

    const startDate = new Date(year, mon - 1, 1);
    const endDate = new Date(year, mon, 0, 23, 59, 59, 999);

    const tutors = await prisma.tutor.findMany({
      where: {
        status: "ACTIVE",
        ...(search
          ? {
              OR: [
                { name: { contains: search, mode: "insensitive" } },
                { nip: { contains: search, mode: "insensitive" } },
              ],
            }
          : {}),
      },
      orderBy: { name: "asc" },
    });

    const rawAttendances = await prisma.tutorAttendance.findMany({
      where: {
        date: { gte: startDate, lte: endDate },
      },
      select: {
        tutorId: true,
        branchId: true,
        date: true,
        timeIn: true,
        status: true,
        teachingHours: true,
      },
      orderBy: { createdAt: "desc" },
    });

    const attendances = dedupeAttendances(rawAttendances);

    const tutorMap: Record<
      string,
      { hadir: number; tidak_hadir: number; totalHours: number }
    > = {};

    attendances.forEach((a) => {
      if (!tutorMap[a.tutorId]) {
        tutorMap[a.tutorId] = { hadir: 0, tidak_hadir: 0, totalHours: 0 };
      }
      if (a.status === "HADIR") {
        tutorMap[a.tutorId].hadir++;
        tutorMap[a.tutorId].totalHours += a.teachingHours || 1;
      } else {
        tutorMap[a.tutorId].tidak_hadir++;
      }
    });

    const result = tutors.map((t) => {
      const att = tutorMap[t.id] || { hadir: 0, tidak_hadir: 0, totalHours: 0 };
      const totalSessions = att.hadir + att.tidak_hadir;
      const attendanceRate =
        totalSessions > 0
          ? parseFloat(((att.hadir / totalSessions) * 100).toFixed(1))
          : 0;

      return {
        id: t.id,
        nip: t.nip,
        name: t.name,
        specialization: t.specialization || "-",
        totalSessions,
        totalHours: att.totalHours,
        hadir: att.hadir,
        tidak_hadir: att.tidak_hadir,
        attendanceRate,
      };
    });

    return NextResponse.json({ success: true, data: result });
  } catch (error) {
    console.error("Report kehadiran error:", error);
    return NextResponse.json({ success: false, data: [], error: String(error) });
  }
}
