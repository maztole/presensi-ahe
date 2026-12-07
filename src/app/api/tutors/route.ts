import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const query = searchParams.get("query") || "";

    const tutors = await prisma.tutor.findMany({
      where: query
        ? {
            OR: [
              { name: { contains: query, mode: "insensitive" } },
              { nip: { contains: query, mode: "insensitive" } },
              { phone: { contains: query, mode: "insensitive" } },
            ],
          }
        : undefined,
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ success: true, data: tutors });
  } catch (error: any) {
    console.error("PRISMA TUTORS GET ERROR:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { name, nip, gender, phone, email, specialization } = body;

    const newTutor = await prisma.tutor.create({
      data: {
        nip: nip || `TUT-${Date.now().toString().slice(-6)}`,
        name,
        gender: gender || "Laki-laki",
        phone,
        email,
        specialization: specialization || "Umum",
      },
    });

    return NextResponse.json({ success: true, data: newTutor }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || "Gagal menyimpan data tentor" },
      { status: 500 }
    );
  }
}

export async function PUT(req: NextRequest) {
  try {
    const body = await req.json();
    const { id, name, nip, gender, phone, email, specialization, status } = body;

    if (!id) {
      return NextResponse.json({ success: false, error: "ID diperlukan" }, { status: 400 });
    }

    const updated = await prisma.tutor.update({
      where: { id },
      data: {
        name,
        nip,
        gender,
        phone,
        email,
        specialization,
        status,
      },
    });

    return NextResponse.json({ success: true, data: updated });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || "Gagal memperbarui data tentor" },
      { status: 500 }
    );
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json({ success: false, error: "ID diperlukan" }, { status: 400 });
    }

    await prisma.tutor.delete({ where: { id } });
    return NextResponse.json({ success: true, message: "Tentor berhasil dihapus" });
  } catch (error: any) {
    console.error("PRISMA TUTORS DELETE ERROR:", error);
    return NextResponse.json(
      { success: false, error: error?.message || "Gagal menghapus data tentor" },
      { status: 500 }
    );
  }
}
