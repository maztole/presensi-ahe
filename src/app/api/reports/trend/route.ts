import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const range = searchParams.get("range") || "weekly";

    const now = new Date();

    if (range === "weekly") {
      const days = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];
      const chartData: { day: string; tentor: number }[] = [];

      for (let i = 6; i >= 0; i--) {
        const targetDate = new Date(now);
        targetDate.setDate(now.getDate() - i);

        const year = targetDate.getFullYear();
        const month = targetDate.getMonth();
        const dateNum = targetDate.getDate();

        const startOfDay = new Date(year, month, dateNum, 0, 0, 0, 0);
        const endOfDay = new Date(year, month, dateNum, 23, 59, 59, 999);
        const dayName = days[targetDate.getDay()];

        const tentorHadir = await prisma.tutorAttendance.count({
          where: {
            date: { gte: startOfDay, lte: endOfDay },
            status: "HADIR",
          },
        });

        chartData.push({ day: dayName, tentor: tentorHadir });
      }

      return NextResponse.json({ success: true, data: chartData });
    } else {
      const chartData: { day: string; tentor: number }[] = [];

      for (let i = 3; i >= 0; i--) {
        const startWeek = new Date(now);
        startWeek.setDate(now.getDate() - i * 7 - 6);
        startWeek.setHours(0, 0, 0, 0);

        const endWeek = new Date(now);
        endWeek.setDate(now.getDate() - i * 7);
        endWeek.setHours(23, 59, 59, 999);

        const tentorHadir = await prisma.tutorAttendance.count({
          where: {
            date: { gte: startWeek, lte: endWeek },
            status: "HADIR",
          },
        });

        chartData.push({ day: `Minggu ${4 - i}`, tentor: tentorHadir });
      }

      return NextResponse.json({ success: true, data: chartData });
    }
  } catch (error: any) {
    console.error("[GET /api/reports/trend] Error:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Gagal memuat tren kehadiran" },
      { status: 500 }
    );
  }
}
