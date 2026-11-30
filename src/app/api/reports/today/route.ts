import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { dedupeAttendances } from "@/lib/attendance-dedupe";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function GET() {
  try {
    const today = new Date();
    const startOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate(), 0, 0, 0, 0);
    const endOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate(), 23, 59, 59, 999);

    // Fetch Today's Tutor Attendances
    const rawTutorAttendances = await prisma.tutorAttendance.findMany({
      where: {
        date: {
          gte: startOfDay,
          lte: endOfDay,
        },
      },
      include: {
        tutor: {
          select: {
            id: true,
            name: true,
            phone: true,
            specialization: true,
          },
        },
        branch: {
          select: {
            name: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    const tutorAttendances = dedupeAttendances(rawTutorAttendances);

    const statusCounts: Record<string, number> = {
      HADIR: 0,
      TIDAK_HADIR: 0,
    };

    tutorAttendances.forEach((ta: any) => {
      if (statusCounts[ta.status] !== undefined) statusCounts[ta.status]++;
    });

    const recentActivities = tutorAttendances.map((ta: any) => {
      const grade = ta.gradeLevel ? `Jenjang ${ta.gradeLevel}` : "Jenjang -";
      const branchName = ta.branch?.name || "";
      return {
        id: `t-${ta.id}`,
        name: ta.tutor.name,
        role: "tutor" as const,
        classOrSubject: branchName ? `${grade} - ${branchName}` : grade,
        timestamp: new Date(ta.timeIn).toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" }) + " WIB",
        status: ta.status.toLowerCase(),
        rawDate: ta.timeIn,
      };
    });

    const absenceList = tutorAttendances
      .filter((ta: any) => ta.status === "TIDAK_HADIR")
      .map((ta: any) => ({
        id: ta.id,
        name: ta.tutor.name,
        role: "tutor" as const,
        classOrSubject: ta.sessionTopic || ta.tutor.specialization || "Tentor",
        status: "tidak_hadir" as const,
        reason: ta.notes || "Tidak hadir",
        parentPhone: ta.tutor.phone || undefined,
      }));

    return NextResponse.json({
      success: true,
      data: {
        statusDistribution: [
          { name: "Hadir", value: statusCounts.HADIR, color: "#10b981" },
          { name: "Tidak Hadir", value: statusCounts.TIDAK_HADIR, color: "#ef4444" },
        ],
        recentActivities,
        absenceList,
        schedules: [],
      },
    });
  } catch (error: any) {
    console.error("Gagal mengambil data dashboard hari ini:", error);
    return NextResponse.json(
      { success: false, error: "Gagal mengambil data dashboard hari ini" },
      { status: 500 }
    );
  }
}
