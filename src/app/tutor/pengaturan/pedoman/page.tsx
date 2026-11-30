"use client";

import React from "react";
import Link from "next/link";
import {
  ArrowLeft,
  BookOpen,
  LayoutDashboard,
  UserCheck,
  Receipt,
  KeyRound,
} from "lucide-react";

const guideItems = [
  {
    icon: LayoutDashboard,
    title: "Dashboard Tentor",
    description:
      "Pantau ringkasan jadwal mengajar hari ini, status kehadiran terkini, dan statistik sesi Anda.",
    color: "bg-sky-50 dark:bg-sky-950/50 text-sky-600 dark:text-sky-400",
  },
  {
    icon: UserCheck,
    title: "Presensi Mengajar",
    description:
      "Catat kehadiran setiap sesi mengajar dan lihat riwayat presensi yang telah tercatat.",
    color:
      "bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400",
  },
  {
    icon: Receipt,
    title: "Rekap Honor",
    description:
      "Cek estimasi honor mengajar berdasarkan jumlah sesi dan jam belajar yang sudah divalidasi.",
    color:
      "bg-amber-50 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400",
  },
  {
    icon: KeyRound,
    title: "Keamanan & Ganti Sandi",
    description:
      "Gunakan menu Ganti Sandi di halaman Akun untuk memperbarui email atau kata sandi secara berkala.",
    color:
      "bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400",
  },
];

export default function TutorUserGuidePage() {
  return (
    <div className="space-y-5 w-full">
      <div>
        <Link
          href="/tutor/pengaturan"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 dark:text-slate-300 hover:text-sky-600 dark:hover:text-sky-400 transition-colors py-1"
        >
          <ArrowLeft size={16} />
          <span>Kembali ke Akun Tentor</span>
        </Link>
        <h1 className="text-2xl font-extrabold text-slate-900 dark:text-slate-100 tracking-tight mt-2">
          Pedoman Pengguna
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
          Panduan singkat penggunaan portal presensi untuk Tentor.
        </p>
      </div>

      <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-5 sm:p-6 shadow-xs space-y-4">
        <div className="flex items-center gap-2 pb-3 border-b border-slate-100 dark:border-slate-800">
          <BookOpen size={18} className="text-blue-600 dark:text-blue-400" />
          <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
            Fitur Utama Portal Tentor
          </h2>
        </div>

        <div className="space-y-3">
          {guideItems.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="flex items-start gap-3.5 p-3.5 rounded-2xl bg-slate-50/80 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800"
              >
                <div
                  className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${item.color}`}
                >
                  <Icon size={18} />
                </div>
                <div className="min-w-0">
                  <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                    {item.title}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 leading-relaxed">
                    {item.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
