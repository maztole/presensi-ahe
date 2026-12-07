import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { buildAttendanceDedupeKey } from "@/lib/attendance-dedupe";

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
      startOfDay = new Date(year, mon - 1, 1, 0, 0, 0, 0);
      endOfDay = new Date(year, mon, 0, 23, 59, 59, 999);
      dateWhere = {
        date: {
          gte: startOfDay,
          lte: endOfDay,
        },
      };
    } else if (date && date.includes("-")) {
      const [y, m, d] = date.split("-").map(Number);
      startOfDay = new Date(y, m - 1, d, 0, 0, 0, 0);
      endOfDay = new Date(y, m - 1, d, 23, 59, 59, 999);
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
      const dateObj = a.date ? new Date(a.date) : new Date();
      const dateKey = dateObj.toISOString().split("T")[0];
      const dedupeKey = buildAttendanceDedupeKey(a);

      if (!uniqueMap.has(dedupeKey)) {
        const dayName = new Intl.DateTimeFormat("id-ID", { weekday: "long" }).format(dateObj);
        const dateFormatted = new Intl.DateTimeFormat("id-ID", {
          day: "numeric",
          month: "short",
          year: "numeric",
        }).format(dateObj);

        const timeInStr = a.timeIn ? new Date(a.timeIn).toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" }) : "-";
        const timeOutStr = a.timeOut ? new Date(a.timeOut).toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" }) : "";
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

    const attendanceDate = date ? new Date(date) : new Date();
    let calculatedTimeIn = new Date();
    if (startTime) {
      const [hours, minutes] = startTime.split(":").map(Number);
      calculatedTimeIn = new Date(attendanceDate);
      if (!isNaN(hours) && !isNaN(minutes)) {
        calculatedTimeIn.setHours(hours, minutes, 0, 0);
      }
    }

    let calculatedTimeOut: Date | null = null;
    if (endTime) {
      const [hours, minutes] = endTime.split(":").map(Number);
      calculatedTimeOut = new Date(attendanceDate);
      if (!isNaN(hours) && !isNaN(minutes)) {
        calculatedTimeOut.setHours(hours, minutes, 0, 0);
      }
    }

    const dayStart = new Date(
      attendanceDate.getFullYear(),
      attendanceDate.getMonth(),
      attendanceDate.getDate(),
      0,
      0,
      0,
      0
    );
    const dayEnd = new Date(
      attendanceDate.getFullYear(),
      attendanceDate.getMonth(),
      attendanceDate.getDate(),
      23,
      59,
      59,
      999
    );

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

    const attendanceDate = date ? new Date(date) : undefined;
    let calculatedTimeIn: Date | undefined = undefined;
    if (startTime && attendanceDate) {
      const [hours, minutes] = startTime.split(":").map(Number);
      calculatedTimeIn = new Date(attendanceDate);
      if (!isNaN(hours) && !isNaN(minutes)) {
        calculatedTimeIn.setHours(hours, minutes, 0, 0);
      }
    }

    let calculatedTimeOut: Date | undefined = undefined;
    if (endTime && attendanceDate) {
      const [hours, minutes] = endTime.split(":").map(Number);
      calculatedTimeOut = new Date(attendanceDate);
      if (!isNaN(hours) && !isNaN(minutes)) {
        calculatedTimeOut.setHours(hours, minutes, 0, 0);
      }
    }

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
