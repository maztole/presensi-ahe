import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";
export const revalidate = 0;

const DEFAULT_SETTINGS_ID = "default-settings";

export async function GET() {
  try {
    let settings = await prisma.settingCMS.findUnique({
      where: { id: DEFAULT_SETTINGS_ID },
    });

    if (!settings) {
      settings = await prisma.settingCMS.create({
        data: { id: DEFAULT_SETTINGS_ID },
      });
    }

    return NextResponse.json(
      { success: true, data: settings },
      { headers: { "Cache-Control": "no-store, no-cache, must-revalidate, proxy-revalidate" } }
    );
  } catch (error: unknown) {
    console.error("GET /api/settings error:", error);
    const message =
      error instanceof Error ? error.message : "Gagal memuat pengaturan sistem";
    return NextResponse.json(
      { success: false, error: message },
      { status: 500 }
    );
  }
}

export async function PUT(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      lesName,
      lesTagline,
      accentColor,
      themeMode,
      sidebarMode,
      lateToleranceMinutes,
    } = body;

    const updateData: {
      lesName?: string;
      lesTagline?: string;
      accentColor?: string;
      themeMode?: string;
      sidebarMode?: string;
      lateToleranceMinutes?: number;
    } = {};
    if (typeof lesName === "string") updateData.lesName = lesName.trim();
    if (typeof lesTagline === "string") updateData.lesTagline = lesTagline.trim();
    if (typeof accentColor === "string") updateData.accentColor = accentColor;
    if (typeof themeMode === "string") updateData.themeMode = themeMode;
    if (typeof sidebarMode === "string") updateData.sidebarMode = sidebarMode;
    if (lateToleranceMinutes !== undefined) {
      updateData.lateToleranceMinutes = Number(lateToleranceMinutes) || 15;
    }

    const updated = await prisma.settingCMS.upsert({
      where: { id: DEFAULT_SETTINGS_ID },
      update: updateData,
      create: {
        id: DEFAULT_SETTINGS_ID,
        ...updateData,
      },
    });

    return NextResponse.json({
      success: true,
      message: "Pengaturan berhasil disimpan ke database!",
      data: updated,
    });
  } catch (error: unknown) {
    console.error("PUT /api/settings error:", error);
    const message =
      error instanceof Error ? error.message : "Gagal menyimpan pengaturan sistem";
    return NextResponse.json(
      { success: false, error: message },
      { status: 500 }
    );
  }
}
