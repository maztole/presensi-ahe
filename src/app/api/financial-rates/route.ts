import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function GET() {
  try {
    const honorConfigs = await prisma.honorRateConfig.findMany({
      orderBy: [{ createdAt: "asc" }, { gradeLevel: "asc" }],
    });

    const honorRates: Record<string, number> = {};
    const gradeLevels: string[] = [];
    honorConfigs.forEach((c) => {
      honorRates[c.gradeLevel] = c.rate;
      gradeLevels.push(c.gradeLevel);
    });

    return NextResponse.json(
      { success: true, data: { honorRates, gradeLevels } },
      { headers: { "Cache-Control": "no-store, no-cache, must-revalidate, proxy-revalidate" } }
    );
  } catch (error: unknown) {
    console.error("Fetch financial rates error:", error);
    const message =
      error instanceof Error ? error.message : "Gagal mengambil tarif honor dari database";
    return NextResponse.json(
      { success: false, error: message },
      { status: 500, headers: { "Cache-Control": "no-store, no-cache, must-revalidate, proxy-revalidate" } }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { honorRates, syncDelete } = body;

    if (!honorRates || typeof honorRates !== "object") {
      return NextResponse.json(
        { success: false, error: "Data honorRates tidak valid" },
        { status: 400 }
      );
    }

    const cleanedEntries: Array<[string, number]> = [];
    for (const [rawLevel, rate] of Object.entries(honorRates)) {
      const gradeLevel = rawLevel.trim();
      if (!gradeLevel) continue;
      cleanedEntries.push([gradeLevel, Math.max(0, Number(rate) || 0)]);
    }

    if (syncDelete) {
      const activeLevels = cleanedEntries.map(([lvl]) => lvl);
      await prisma.honorRateConfig.deleteMany({
        where: activeLevels.length > 0 ? { gradeLevel: { notIn: activeLevels } } : undefined,
      });
    }

    for (const [gradeLevel, rate] of cleanedEntries) {
      await prisma.honorRateConfig.upsert({
        where: { gradeLevel },
        update: { rate },
        create: { gradeLevel, rate },
      });
    }

    const updatedConfigs = await prisma.honorRateConfig.findMany({
      orderBy: [{ createdAt: "asc" }, { gradeLevel: "asc" }],
    });
    const updatedRates: Record<string, number> = {};
    const gradeLevels: string[] = [];
    updatedConfigs.forEach((c) => {
      updatedRates[c.gradeLevel] = c.rate;
      gradeLevels.push(c.gradeLevel);
    });

    return NextResponse.json({
      success: true,
      message: "Tarif honor tentor berhasil diperbarui!",
      data: { honorRates: updatedRates, gradeLevels },
    });
  } catch (error) {
    console.error("Update financial rates error:", error);
    return NextResponse.json(
      { success: false, error: String(error) },
      { status: 500 }
    );
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const gradeLevel = searchParams.get("gradeLevel")?.trim();

    if (!gradeLevel) {
      return NextResponse.json(
        { success: false, error: "Nama jenjang wajib diberikan" },
        { status: 400 }
      );
    }

    await prisma.honorRateConfig.delete({
      where: { gradeLevel },
    });

    const updatedConfigs = await prisma.honorRateConfig.findMany({
      orderBy: [{ createdAt: "asc" }, { gradeLevel: "asc" }],
    });
    const honorRates: Record<string, number> = {};
    const gradeLevels: string[] = [];
    updatedConfigs.forEach((c) => {
      honorRates[c.gradeLevel] = c.rate;
      gradeLevels.push(c.gradeLevel);
    });

    return NextResponse.json({
      success: true,
      message: `Jenjang "${gradeLevel}" berhasil dihapus`,
      data: { honorRates, gradeLevels },
    });
  } catch (error: unknown) {
    console.error("Delete financial rate error:", error);
    const message =
      error instanceof Error ? error.message : "Gagal menghapus jenjang";
    return NextResponse.json(
      { success: false, error: message },
      { status: 500 }
    );
  }
}
