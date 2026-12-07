import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest) {
  try {
    const { email, password } = await req.json();

    if (!email || !password) {
      return NextResponse.json(
        { success: false, error: "Email/NIP dan password wajib diisi!" },
        { status: 400 }
      );
    }

    // 1. Cek User DB (Tabel `users` - ADMIN, SUPERADMIN, STAFF, TENTOR)
    const user = await prisma.user.findFirst({
      where: {
        OR: [
          { email: { equals: email, mode: "insensitive" } },
          { name: { equals: email, mode: "insensitive" } },
        ],
      },
    });

    if (user && user.passwordHash === password) {
      // Ambil data profil tutor jika role TENTOR
      let tutorProfile = null;
      if (user.role === "TENTOR") {
        tutorProfile = await prisma.tutor.findFirst({
          where: {
            OR: [{ id: user.id }, { email: user.email }],
          },
        });
      }

      return NextResponse.json({
        success: true,
        data: {
          id: tutorProfile?.id || user.id,
          name: tutorProfile?.name || user.name,
          email: user.email,
          nip: tutorProfile?.nip || "",
          phone: tutorProfile?.phone || "",
          specialization: tutorProfile?.specialization || "",
          role: user.role === "TENTOR" ? "TENTOR" : user.role,
        },
        token: `jwt-token-${user.role.toLowerCase()}-${Date.now()}`,
      });
    }

    // 2. Cek Tutor DB (Jika akun login dicari berdasarkan email atau NIP tutor)
    const tutor = await prisma.tutor.findFirst({
      where: {
        OR: [
          { email: { equals: email, mode: "insensitive" } },
          { nip: { equals: email, mode: "insensitive" } },
        ],
      },
    });

    if (tutor) {
      // Cari kredensial password dari tabel `users`
      const tutorUser = await prisma.user.findFirst({
        where: {
          OR: [
            { id: tutor.id },
            ...(tutor.email ? [{ email: tutor.email }] : []),
          ],
        },
      });

      const isPasswordValid = tutorUser
        ? password === tutorUser.passwordHash
        : password === "12345678" || password === tutor.nip;

      if (isPasswordValid) {
        return NextResponse.json({
          success: true,
          data: {
            id: tutor.id,
            name: tutor.name,
            email: tutor.email || `${tutor.nip}@bimbel.id`,
            nip: tutor.nip,
            phone: tutor.phone,
            specialization: tutor.specialization,
            role: "TENTOR",
          },
          token: `jwt-token-tutor-${Date.now()}`,
        });
      }
    }

    return NextResponse.json(
      { success: false, error: "Username atau password salah." },
      { status: 401 }
    );
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || "Terjadi kesalahan pada server" },
      { status: 500 }
    );
  }
}
