import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { buildAttendanceDedupeKey } from "@/lib/attendance-dedupe";
import {
  formatWibTime,
  normalizeDateString,
  nowAsWallClockDate,
  parseDateOnlyUtc,
  parseWibDateTime,
} from "@/lib/wib-date";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const date = searchParams.get("date");
    const month = searchParams.get("month"); // YYYY-MM
    const tutorId = searchParams.get("tutorId");
    const tutorName = searchParams.get("tutorName");
    const status = searchParams.get("status");

    let dateWhere: any = {};
    let startOfDay = new Date();
    let endOfDay = new Date();

    if (month && month.includes("-")) {
      const [year, mon] = month.split("-").map(Number);
      startOfDay = new Date(Date.UTC(year, mon - 1, 1, 0, 0, 0, 0));
      endOfDay = new Date(Date.UTC(year, mon, 0, 23, 59, 59, 999));
      dateWhere = {
        date: {
          gte: startOfDay,
          lte: endOfDay,
        },
      };
    } else if (date && date.includes("-")) {
      const dateStr = normalizeDateString(date);
      startOfDay = new Date(`${dateStr}T00:00:00.000Z`);
      endOfDay = new Date(`${dateStr}T23:59:59.999Z`);
      dateWhere = {
        date: {
          gte: startOfDay,
          lte: endOfDay,
        },
      };
    }

    const tutorCondition: any = {};
    if (tutorId) {
      tutorCondition.tutorId = tutorId;
    } else if (tutorName) {
      tutorCondition.tutor = { name: { contains: tutorName, mode: "insensitive" } };
    }

    const attendances = await prisma.tutorAttendance.findMany({
      where: {
        ...dateWhere,
        ...tutorCondition,
        ...(status ? { status: status as any } : {}),
      },
      include: {
        tutor: true,
        branch: true,
      },
      orderBy: { createdAt: "desc" },
    });

    // Deduplikasi record berulang pada tanggal, tentor, cabang, & jam mulai yang sama
    const uniqueMap = new Map<string, any>();

    for (const a of attendances) {
      const dateKey = normalizeDateString(a.date);
      const dateObj = parseDateOnlyUtc(dateKey);
      const dedupeKey = buildAttendanceDedupeKey(a);

      if (!uniqueMap.has(dedupeKey)) {
        const dayName = new Intl.DateTimeFormat("id-ID", {
          weekday: "long",
          timeZone: "UTC",
        }).format(dateObj);
        const dateFormatted = new Intl.DateTimeFormat("id-ID", {
          day: "numeric",
          month: "short",
          year: "numeric",
          timeZone: "UTC",
        }).format(dateObj);

        const timeInStr = formatWibTime(a.timeIn);
        const timeOutStr = a.timeOut ? formatWibTime(a.timeOut) : "";
        const timeDisplay = timeOutStr ? `${timeInStr} - ${timeOutStr}` : timeInStr;

        uniqueMap.set(dedupeKey, {
          id: a.id,
          tutorId: a.tutorId,
          tutorName: a.tutor?.name || a.recordedBy || "Tentor",
          branchId: a.branchId || "",
          branchName: a.branch?.name || "Cabang Utama",
          sessionTopic: a.sessionTopic || "Sesi Pembelajaran",
          gradeLevel: a.gradeLevel || "SMA",
          teachingHours: a.teachingHours,
          date: dateKey,
          fullDateFormatted: `${dayName}, ${dateFormatted}`,
          timeIn: timeInStr,
          timeOut: timeOutStr,
          timeDisplay,
          status: a.status,
          notes: a.notes,
        });
      }
    }

    const formatted = Array.from(uniqueMap.values());

    return NextResponse.json({ success: true, data: formatted });
  } catch (error: any) {
    console.error("PRISMA TUTOR ATTENDANCES GET ERROR:", error);
    return NextResponse.json(
      { success: false, data: [], error: error?.message || "Gagal mengambil data presensi tentor" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { tutorId, tutorName, branchId, sessionTopic, gradeLevel, teachingHours, status, notes, date, startTime, endTime } = body;

    let targetTutorId = tutorId;

    if (!targetTutorId && tutorName) {
      const existing = await prisma.tutor.findFirst({
        where: { name: { contains: tutorName, mode: "insensitive" } },
      });
      if (existing) targetTutorId = existing.id;
    }

    if (!targetTutorId) {
      return NextResponse.json(
        { success: false, error: "Data tentor tidak ditemukan di database." },
        { status: 400 }
      );
    }

    // Resolve branchId: if not passed, find first branch or default
    let resolvedBranchId = branchId || null;
    if (!resolvedBranchId) {
      const firstBranch = await prisma.branch.findFirst({ where: { isActive: true } });
      resolvedBranchId = firstBranch?.id || null;
    }

    const dateStr = normalizeDateString(date);
    const attendanceDate = parseDateOnlyUtc(dateStr);
    const calculatedTimeIn =
      (startTime ? parseWibDateTime(dateStr, startTime) : null) ||
      nowAsWallClockDate(dateStr);

    const calculatedTimeOut = endTime ? parseWibDateTime(dateStr, endTime) : null;

    const dayStart = new Date(`${dateStr}T00:00:00.000Z`);
    const dayEnd = new Date(`${dateStr}T23:59:59.999Z`);

    const existingSameSession = await prisma.tutorAttendance.findFirst({
      where: {
        tutorId: targetTutorId,
        branchId: resolvedBranchId,
        date: { gte: dayStart, lte: dayEnd },
        timeIn: calculatedTimeIn,
      },
      orderBy: { createdAt: "desc" },
    });

    if (existingSameSession) {
      const updatedExisting = await prisma.tutorAttendance.update({
        where: { id: existingSameSession.id },
        data: {
          timeOut: calculatedTimeOut,
          status: (status?.toUpperCase() || "HADIR") as any,
          sessionTopic: sessionTopic || existingSameSession.sessionTopic,
          gradeLevel: gradeLevel || existingSameSession.gradeLevel,
          teachingHours: teachingHours ? Number(teachingHours) : existingSameSession.teachingHours,
          notes: notes !== undefined ? notes : existingSameSession.notes,
          recordedBy: tutorName || existingSameSession.recordedBy,
        },
      });
      return NextResponse.json({ success: true, data: updatedExisting }, { status: 200 });
    }

    let newAttendance;
    try {
      newAttendance = await prisma.tutorAttendance.create({
        data: {
          tutorId: targetTutorId,
          branchId: resolvedBranchId,
          date: attendanceDate,
          timeIn: calculatedTimeIn,
          timeOut: calculatedTimeOut,
          status: status?.toUpperCase() || "HADIR",
          sessionTopic: sessionTopic || "Mengajar Reguler",
          gradeLevel: gradeLevel || "SMA",
          teachingHours: teachingHours ? Number(teachingHours) : 1.0,
          notes: notes || null,
          recordedBy: tutorName || null,
        } as any,
      });
    } catch (e: any) {
      if (e?.message?.includes("branchId")) {
        newAttendance = await prisma.tutorAttendance.create({
          data: {
            tutorId: targetTutorId,
            date: attendanceDate,
            timeIn: calculatedTimeIn,
            timeOut: calculatedTimeOut,
            status: status?.toUpperCase() || "HADIR",
            sessionTopic: sessionTopic || "Mengajar Reguler",
            gradeLevel: gradeLevel || "SMA",
            teachingHours: teachingHours ? Number(teachingHours) : 1.0,
            notes: notes || null,
            recordedBy: tutorName || null,
          },
        });
      } else {
        throw e;
      }
    }

    return NextResponse.json({ success: true, data: newAttendance }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || "Gagal mencatat presensi tentor" },
      { status: 500 }
    );
  }
}

export async function PUT(req: NextRequest) {
  try {
    const body = await req.json();
    const { id, tutorId, tutorName, branchId, sessionTopic, gradeLevel, teachingHours, status, notes, date, startTime, endTime } = body;

    if (!id) {
      return NextResponse.json({ success: false, error: "ID presensi tentor dibutuhkan" }, { status: 400 });
    }

    let targetTutorId = tutorId;
    if (!targetTutorId && tutorName) {
      const existing = await prisma.tutor.findFirst({
        where: { name: { contains: tutorName, mode: "insensitive" } },
      });
      if (existing) targetTutorId = existing.id;
    }

    let existingDateStr: string | null = date ? normalizeDateString(date) : null;
    if (!existingDateStr && (startTime || endTime)) {
      const currentAtt = await prisma.tutorAttendance.findUnique({
        where: { id },
        select: { date: true },
      });
      existingDateStr = normalizeDateString(currentAtt?.date);
    }

    const attendanceDate = date ? parseDateOnlyUtc(date) : undefined;
    const calculatedTimeIn =
      startTime && existingDateStr
        ? parseWibDateTime(existingDateStr, startTime) || undefined
        : undefined;
    const calculatedTimeOut =
      endTime && existingDateStr
        ? parseWibDateTime(existingDateStr, endTime) || undefined
        : undefined;

    let updated;
    try {
      updated = await prisma.tutorAttendance.update({
        where: { id },
        data: {
          ...(targetTutorId ? { tutorId: targetTutorId } : {}),
          ...(branchId !== undefined ? { branchId } : {}),
          ...(attendanceDate ? { date: attendanceDate } : {}),
          ...(calculatedTimeIn ? { timeIn: calculatedTimeIn } : {}),
          ...(calculatedTimeOut !== undefined ? { timeOut: calculatedTimeOut } : {}),
          ...(status ? { status: status.toUpperCase() as any } : {}),
          ...(sessionTopic ? { sessionTopic } : {}),
          ...(gradeLevel ? { gradeLevel } : {}),
          ...(teachingHours ? { teachingHours: Number(teachingHours) } : {}),
          notes: notes !== undefined ? notes : undefined,
          recordedBy: tutorName !== undefined ? tutorName : undefined,
        } as any,
      });
    } catch (e: any) {
      updated = await prisma.tutorAttendance.update({
        where: { id },
        data: {
          ...(targetTutorId ? { tutorId: targetTutorId } : {}),
          ...(attendanceDate ? { date: attendanceDate } : {}),
          ...(calculatedTimeIn ? { timeIn: calculatedTimeIn } : {}),
          ...(calculatedTimeOut !== undefined ? { timeOut: calculatedTimeOut } : {}),
          ...(status ? { status: status.toUpperCase() as any } : {}),
          ...(sessionTopic ? { sessionTopic } : {}),
          ...(gradeLevel ? { gradeLevel } : {}),
          ...(teachingHours ? { teachingHours: Number(teachingHours) } : {}),
          notes: notes !== undefined ? notes : undefined,
          recordedBy: tutorName !== undefined ? tutorName : undefined,
        },
      });
    }

    return NextResponse.json({ success: true, data: updated });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || "Gagal memperbarui presensi tentor" },
      { status: 500 }
    );
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json({ success: false, error: "ID presensi tidak ditemukan" }, { status: 400 });
    }

    await prisma.tutorAttendance.delete({
      where: { id },
    });

    return NextResponse.json({ success: true, message: "Data presensi tentor berhasil dihapus" });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || "Gagal menghapus data presensi tentor" },
      { status: 500 }
    );
  }
}
