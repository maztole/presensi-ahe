import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const query = searchParams.get("query") || "";

    const where = query
      ? {
          OR: [
            { name: { contains: query, mode: "insensitive" as const } },
            { code: { contains: query, mode: "insensitive" as const } },
            { address: { contains: query, mode: "insensitive" as const } },
          ],
        }
      : undefined;

    const branches = await prisma.branch.findMany({
      where,
      include: {
        _count: {
          select: { tutorAttendances: true },
        },
      },
      orderBy: { code: "asc" },
    });

    const formatted = branches.map((b) => ({
      ...b,
      tutorAttendanceCount: b._count?.tutorAttendances ?? 0,
    }));

    return NextResponse.json({ success: true, data: formatted });
  } catch (error: any) {
    console.error("PRISMA BRANCHES GET ERROR:", error);
    return NextResponse.json(
      { success: false, data: [], error: error?.message || "Gagal mengambil data cabang" },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { code, name, address, phone, isActive } = body;

    if (!name || !code) {
      return NextResponse.json(
        { success: false, error: "Kode dan Nama Cabang wajib diisi." },
        { status: 400 }
      );
    }

    const existing = await prisma.branch.findUnique({
      where: { code },
    });

    if (existing) {
      return NextResponse.json(
        { success: false, error: `Kode cabang '${code}' sudah digunakan.` },
        { status: 400 }
      );
    }

    const newBranch = await prisma.branch.create({
      data: {
        code,
        name,
        address: address || null,
        phone: phone || null,
        isActive: isActive ?? true,
      },
    });

    return NextResponse.json({ success: true, data: newBranch }, { status: 201 });
  } catch (error: any) {
    console.error("PRISMA BRANCH POST ERROR:", error);
    return NextResponse.json(
      { success: false, error: error?.message || "Gagal membuat cabang" },
      { status: 500 }
    );
  }
}

export async function PUT(req: Request) {
  try {
    const body = await req.json();
    const { id, code, name, address, phone, isActive } = body;

    if (!id) {
      return NextResponse.json(
        { success: false, error: "ID Cabang wajib diberikan." },
        { status: 400 }
      );
    }

    const updated = await prisma.branch.update({
      where: { id },
      data: {
        ...(code && { code }),
        ...(name && { name }),
        address: address !== undefined ? address : undefined,
        phone: phone !== undefined ? phone : undefined,
        isActive: isActive !== undefined ? isActive : undefined,
      },
    });

    return NextResponse.json({ success: true, data: updated });
  } catch (error: any) {
    console.error("PRISMA BRANCH PUT ERROR:", error);
    return NextResponse.json(
      { success: false, error: error?.message || "Gagal memperbarui cabang" },
      { status: 500 }
    );
  }
}

export async function DELETE(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json(
        { success: false, error: "ID Cabang wajib diberikan." },
        { status: 400 }
      );
    }

    await prisma.branch.delete({
      where: { id },
    });

    return NextResponse.json({ success: true, message: "Cabang berhasil dihapus." });
  } catch (error: any) {
    console.error("PRISMA BRANCH DELETE ERROR:", error);
    return NextResponse.json(
      { success: false, error: error?.message || "Gagal menghapus cabang" },
      { status: 500 }
    );
  }
}
