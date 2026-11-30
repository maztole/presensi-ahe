import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";
export const revalidate = 0;

const DEFAULT_HONOR_RATES: Record<string, number> = {
  SD: 18000,
  SMP: 20000,
  SMA: 22000,
};

export async function GET() {
  try {
    const honorConfigs = await prisma.honorRateConfig.findMany({
      orderBy: { gradeLevel: "asc" },
    });

    const honorRates = { ...DEFAULT_HONOR_RATES };
    honorConfigs.forEach((c) => {
      honorRates[c.gradeLevel] = c.rate;
    });

    return NextResponse.json(
      { success: true, data: { honorRates } },
      { headers: { "Cache-Control": "no-store, no-cache, must-revalidate, proxy-revalidate" } }
    );
  } catch (error) {
    console.error("Fetch financial rates error:", error);
    return NextResponse.json(
      { success: true, data: { honorRates: DEFAULT_HONOR_RATES } },
      { headers: { "Cache-Control": "no-store, no-cache, must-revalidate, proxy-revalidate" } }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { honorRates } = body;

    if (honorRates && typeof honorRates === "object") {
      for (const [gradeLevel, rate] of Object.entries(honorRates)) {
        await prisma.honorRateConfig.upsert({
          where: { gradeLevel },
          update: { rate: Number(rate) },
          create: { gradeLevel, rate: Number(rate) },
        });
      }
    }

    return NextResponse.json({
      success: true,
      message: "Tarif honor tentor berhasil diperbarui!",
    });
  } catch (error) {
    console.error("Update financial rates error:", error);
    return NextResponse.json(
      { success: false, error: String(error) },
      { status: 500 }
    );
  }
}
