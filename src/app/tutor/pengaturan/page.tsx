"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useThemeCMS } from "@/context/ThemeContext";
import { FloatingNotice } from "@/components/ui/FloatingNotice";
import {
  KeyRound,
  ChevronRight,
  LogOut,
  Mail,
  Phone,
  IdCard,
  BookOpen,
  BellRing,
} from "lucide-react";

export default function TutorSettingsPage() {
  const router = useRouter();
  const { themeColors } = useThemeCMS();
  const [tutorUser, setTutorUser] = useState<any>(null);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [nip, setNip] = useState("");
  const [phone, setPhone] = useState("");
  const [deviceNotif, setDeviceNotif] = useState(false);
  const [notice, setNotice] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  useEffect(() => {
    try {
      const sess = localStorage.getItem("user_session");
      if (sess) {
        const parsed = JSON.parse(sess);
        setTutorUser(parsed);
        setName(parsed.name || "");
        setEmail(parsed.email || "");
        setNip(parsed.nip || "");
        setPhone(parsed.phone || "");
      }
      const savedNotif = localStorage.getItem("tutor_device_notifications");
      if (savedNotif === "true") {
        setDeviceNotif(true);
      }
    } catch {}
  }, []);

  const handleToggleDeviceNotif = async () => {
    const nextValue = !deviceNotif;

    if (
      nextValue &&
      typeof window !== "undefined" &&
      "Notification" in window &&
      Notification.permission === "default"
    ) {
      try {
        const permission = await Notification.requestPermission();
        if (permission === "denied") {
          setNotice({
            type: "error",
            text: "Izin notifikasi diblokir oleh browser. Aktifkan melalui pengaturan situs.",
          });
          return;
        }
      } catch {}
    }

    setDeviceNotif(nextValue);
    try {
      localStorage.setItem("tutor_device_notifications", String(nextValue));
    } catch {}

    setNotice({
      type: "success",
      text: nextValue
        ? "Notifikasi perangkat diaktifkan."
        : "Notifikasi perangkat dinonaktifkan.",
    });
  };

  const handleLogout = () => {
    if (confirm("Apakah Anda yakin ingin keluar dari akun ini?")) {
      localStorage.removeItem("user_session");
      localStorage.removeItem("epresensi_admin_id");
      router.push("/login");
    }
  };

  const initials =
    (name || tutorUser?.name || "Tentor")
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((word: string) => word[0]?.toUpperCase() || "")
      .join("") || "TT";

  return (
    <div className="space-y-4 w-full">
      <FloatingNotice
        notice={notice}
        onClose={() => setNotice(null)}
        duration={3000}
      />

      {/* Header Menu Akun */}
      <div className="pb-1">
        <h1 className="text-2xl font-extrabold text-slate-900 dark:text-slate-100 tracking-tight">
          Akun Tentor
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
          Kelola informasi akun dan ganti sandi Anda.
        </p>
      </div>

      {/* Kartu Informasi Akun */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-5 shadow-xs">
        <div className="flex items-center gap-4">
          <div
            className={`w-16 h-16 rounded-full bg-linear-to-tr ${themeColors.logoGradient} text-white flex items-center justify-center text-xl font-extrabold shadow-md ${themeColors.shadow} shrink-0`}
          >
            {initials}
          </div>
          <div className="min-w-0 flex-1 space-y-1">
            <h2 className="font-bold text-slate-900 dark:text-slate-100 text-base truncate">
              {name || tutorUser?.name || "Tentor Utama"}
            </h2>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Tentor
            </p>
            <div className="pt-1 space-y-1">
              <div className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300 min-w-0">
                <Mail size={13} className="text-slate-400 shrink-0" />
                <span className="truncate">
                  {email || tutorUser?.email || "tentor@lesku.id"}
                </span>
              </div>
              {phone ? (
                <div className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300 min-w-0">
                  <Phone size={13} className="text-slate-400 shrink-0" />
                  <span className="truncate">{phone}</span>
                </div>
              ) : (
                <div className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300 min-w-0">
                  <IdCard size={13} className="text-slate-400 shrink-0" />
                  <span className="truncate">
                    {nip || tutorUser?.nip || "NIP-TUTOR"}
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Kartu Tersendiri: Ganti Sandi */}
      <Link
        href="/tutor/pengaturan/ganti-sandi"
        className="group flex items-center justify-between gap-4 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-4 sm:p-5 shadow-xs hover:border-sky-300 dark:hover:border-sky-800 hover:shadow-md transition-all active:scale-[0.99]"
      >
        <div className="flex items-center gap-3.5 min-w-0">
          <div className="w-11 h-11 rounded-2xl bg-sky-50 dark:bg-sky-950/50 border border-sky-100 dark:border-sky-900/60 text-sky-600 dark:text-sky-400 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
            <KeyRound size={20} />
          </div>
          <div className="min-w-0">
            <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 truncate">
              Ganti Sandi
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
              Perbarui email &amp; kata sandi akun tentor Anda.
            </p>
          </div>
        </div>
        <ChevronRight
          size={18}
          className="text-slate-400 group-hover:text-sky-600 dark:group-hover:text-sky-400 group-hover:translate-x-0.5 transition-all shrink-0"
        />
      </Link>

      {/* Kartu Pedoman Pengguna */}
      <Link
        href="/tutor/pengaturan/pedoman"
        className="group flex items-center justify-between gap-4 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-4 sm:p-5 shadow-xs hover:border-blue-300 dark:hover:border-blue-800 hover:shadow-md transition-all active:scale-[0.99]"
      >
        <div className="flex items-center gap-3.5 min-w-0">
          <div className="w-11 h-11 rounded-2xl bg-blue-50 dark:bg-blue-950/50 border border-blue-100 dark:border-blue-900/60 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
            <BookOpen size={20} />
          </div>
          <div className="min-w-0">
            <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 truncate">
              Pedoman Pengguna
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
              Pelajari penggunaan aplikasi presensi untuk Tentor.
            </p>
          </div>
        </div>
        <ChevronRight
          size={18}
          className="text-slate-400 group-hover:text-blue-600 dark:group-hover:text-blue-400 group-hover:translate-x-0.5 transition-all shrink-0"
        />
      </Link>

      {/* Kartu Notifikasi Perangkat */}
      <div className="flex items-center justify-between gap-4 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-4 sm:p-5 shadow-xs">
        <div className="flex items-center gap-3.5 min-w-0">
          <div className="w-11 h-11 rounded-2xl bg-blue-50 dark:bg-blue-950/50 border border-blue-100 dark:border-blue-900/60 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
            <BellRing size={20} />
          </div>
          <div className="min-w-0">
            <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 truncate">
              Notifikasi Perangkat
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 leading-relaxed">
              Aktifkan agar pemberitahuan penting tetap masuk walau aplikasi sedang ditutup.
            </p>
          </div>
        </div>

        <button
          type="button"
          role="switch"
          aria-checked={deviceNotif}
          aria-label="Aktifkan notifikasi perangkat"
          onClick={handleToggleDeviceNotif}
          className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
            deviceNotif
              ? "bg-blue-600 dark:bg-blue-500"
              : "bg-slate-300 dark:bg-slate-700"
          }`}
        >
          <span
            className={`pointer-events-none inline-block h-6 w-6 transform rounded-full bg-white shadow-sm ring-0 transition duration-200 ease-in-out ${
              deviceNotif ? "translate-x-5" : "translate-x-0"
            }`}
          />
        </button>
      </div>

      {/* Tombol Keluar dari Akun di bawah Notifikasi Perangkat */}
      <button
        type="button"
        onClick={handleLogout}
        className="w-full py-3.5 px-4 rounded-2xl border border-rose-200/90 dark:border-rose-900/60 bg-rose-50/90 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 font-bold text-sm hover:bg-rose-600 hover:text-white transition-all flex items-center justify-center gap-2 cursor-pointer shadow-xs active:scale-[0.99]"
      >
        <LogOut size={17} />
        <span>Keluar dari Akun</span>
      </button>
    </div>
  );
}
