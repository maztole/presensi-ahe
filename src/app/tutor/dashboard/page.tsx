"use client";

import React, { useState, useEffect, useCallback } from "react";
import { useThemeCMS } from "@/context/ThemeContext";
import { TutorQuickAttendanceModal } from "@/components/modals/TutorQuickAttendanceModal";
import { TutorTopActions } from "@/components/tutor/TutorTopActions";
import { FloatingNotice } from "@/components/ui/FloatingNotice";
import {
  CalendarClock,
  Clock,
  Plus,
  CheckCircle2,
  MapPin,
} from "lucide-react";

interface AttendanceRecord {
  id: string;
  tutorId: string;
  tutorName: string;
  branchId?: string;
  branchName?: string;
  sessionTopic?: string;
  gradeLevel?: string;
  teachingHours: number;
  date: string;
  timeIn?: string;
  timeOut?: string;
  status: string;
  notes?: string;
}

const DEFAULT_RATES: Record<string, number> = {
  SD: 18000,
  SMP: 20000,
  SMA: 22000,
};

export default function TutorDashboardPage() {
  const { themeColors } = useThemeCMS();
  const [tutorUser, setTutorUser] = useState<any>(null);
  const [userLoaded, setUserLoaded] = useState(false);

  // States
  const [attendances, setAttendances] = useState<AttendanceRecord[]>([]);
  const [rates, setRates] = useState<Record<string, number>>(DEFAULT_RATES);
  const [loading, setLoading] = useState(true);
  const [isAttendanceModalOpen, setIsAttendanceModalOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Tanggal Hari Ini
  const todayObj = new Date();
  const todayStr = todayObj.toISOString().split("T")[0];
  const currentMonth = todayStr.slice(0, 7); // "YYYY-MM"

  const todayFormatted = new Intl.DateTimeFormat("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(todayObj);

  // Load session
  useEffect(() => {
    try {
      const sess = localStorage.getItem("user_session");
      if (sess) {
        setTutorUser(JSON.parse(sess));
      }
    } catch (e) {
      console.error(e);
    } finally {
      setUserLoaded(true);
    }
  }, []);

  // Fetch Data
  const loadDashboardData = useCallback(async () => {
    if (!userLoaded) return;
    setLoading(true);

    try {
      const currentTutorName = tutorUser?.name?.trim() || "";
      const queryParams = new URLSearchParams();
      queryParams.set("month", currentMonth);
      if (currentTutorName) {
        queryParams.set("tutorName", currentTutorName);
      }

      const [resAttendances, resRates] = await Promise.all([
        fetch(`/api/tutor-attendances?${queryParams.toString()}`, {
          cache: "no-store",
        })
          .then((r) => r.json())
          .catch(() => null),
        fetch("/api/financial-rates", { cache: "no-store" })
          .then((r) => r.json())
          .catch(() => null),
      ]);

      // 1. Rates
      if (resRates?.success && resRates.data?.honorRates) {
        setRates(resRates.data.honorRates);
      }

      // 2. Attendances
      if (resAttendances?.success && Array.isArray(resAttendances.data)) {
        let list: AttendanceRecord[] = resAttendances.data;
        if (currentTutorName) {
          const nameLower = currentTutorName.toLowerCase();
          list = list.filter(
            (a: any) =>
              (a.tutorName && a.tutorName.toLowerCase().includes(nameLower)) ||
              (a.tutorId && tutorUser?.id && a.tutorId === tutorUser.id)
          );
        }
        setAttendances(list);
      } else {
        setAttendances([]);
      }
    } catch (e) {
      console.error("Gagal memuat data dashboard tentor:", e);
      setAttendances([]);
    } finally {
      setLoading(false);
    }
  }, [userLoaded, tutorUser, currentMonth]);

  useEffect(() => {
    loadDashboardData();
  }, [loadDashboardData]);

  // Cek Status Presensi Hari Ini
  const todaySessions = attendances.filter((a) => {
    if (!a.date) return false;
    return a.date.startsWith(todayStr);
  });
  const hasAttendedToday = todaySessions.length > 0;
  const todayTotalHours = todaySessions.reduce(
    (sum, a) => sum + (a.teachingHours || 1),
    0
  );
  const todayTotalHonor = todaySessions.reduce((sum, a) => {
    const grade = a.gradeLevel || "SMA";
    const r = rates[grade] || 20000;
    const h = a.teachingHours || 1;
    return sum + r * h;
  }, 0);

  const handleModalSuccess = () => {
    setToastMessage("Presensi mengajar berhasil dicatat dan diverifikasi!");
    loadDashboardData();
    setTimeout(() => setToastMessage(null), 4000);
  };

  return (
    <div className="space-y-4">
      {/* Floating Notifikasi - tidak mengubah layout web */}
      <FloatingNotice
        notice={toastMessage}
        onClose={() => setToastMessage(null)}
        duration={4000}
      />

      {/* Greeting Card with Theme Toggle & Notifications */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl p-4 sm:p-5 border border-slate-200/80 dark:border-slate-800 shadow-xs flex items-center justify-between gap-3">
        <div className="space-y-0.5 sm:space-y-1 min-w-0">
          <h2 className="text-base sm:text-lg font-bold text-slate-800 dark:text-slate-100 leading-snug">
            Halo, {tutorUser?.name ? tutorUser.name.trim().split(" ")[0] : "Tentor"} 👋
          </h2>
          <p className="text-xs sm:text-sm font-medium text-slate-500 dark:text-slate-400 leading-snug">
            Selamat datang di E-Presensi AHE
          </p>
        </div>

        <TutorTopActions />
      </div>

      {/* Kartu Jadwal & Sesi Mengajar Hari Ini */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-xs overflow-hidden">
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-slate-100 dark:border-slate-800/80 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-sky-100/70 dark:bg-sky-950/50 text-sky-700 dark:text-sky-300 flex items-center justify-center shrink-0">
              <CalendarClock className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm sm:text-base font-bold text-slate-900 dark:text-slate-100 leading-tight">
                Jadwal & Sesi Hari Ini
              </h2>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                {todayFormatted}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {todaySessions.length > 0 ? (
              <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-100/70 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-300 border border-emerald-200/80 dark:border-emerald-800/50">
                {todaySessions.length} Sesi Selesai
              </span>
            ) : (
              <span className="text-[11px] font-medium text-slate-400 dark:text-slate-500">
                Belum ada sesi
              </span>
            )}
          </div>
        </div>

        {/* Content */}
        {loading ? (
          <div className="p-6 text-center text-xs text-slate-400">
            Memuat data sesi hari ini...
          </div>
        ) : todaySessions.length > 0 ? (
          <div className="p-4 sm:p-5 space-y-3">
            <div className="space-y-2.5">
              {todaySessions.map((s, idx) => {
                const grade = s.gradeLevel || "SMA";
                const rate = rates[grade] || 20000;
                const honor = rate * (s.teachingHours || 1);

                return (
                  <div
                    key={s.id || idx}
                    className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/70 dark:border-slate-700/60 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="flex items-start gap-3">
                      <div className="w-9 h-9 rounded-xl bg-purple-100/80 dark:bg-purple-950/50 text-purple-700/90 dark:text-purple-300 font-bold text-xs flex items-center justify-center shrink-0">
                        {grade}
                      </div>
                      <div className="space-y-0.5">
                        <div className="flex items-center gap-2">
                          <h4 className="text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-100">
                            {s.sessionTopic || "Sesi Bimbingan Belajar"}
                          </h4>
                          <span className="text-[10px] font-semibold text-emerald-800 dark:text-emerald-300 bg-emerald-100/80 dark:bg-emerald-950/60 px-1.5 py-0.5 rounded">
                            Tercatat
                          </span>
                        </div>
                        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                          {s.branchName && (
                            <span className="flex items-center gap-1">
                              <MapPin className="w-3 h-3 text-slate-400" />
                              {s.branchName}
                            </span>
                          )}
                          {s.branchName && <span>•</span>}
                          <span className="flex items-center gap-1">
                            <Clock className="w-3 h-3 text-slate-400" />
                            {s.teachingHours || 1.5} Jam
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <span className="text-xs font-bold text-emerald-700 dark:text-emerald-400">
                        +Rp {honor.toLocaleString("id-ID")}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Quick summary & add session */}
            <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-t border-slate-100 dark:border-slate-800 text-xs">
              <span className="text-slate-500 dark:text-slate-400">
                Total hari ini: <strong className="text-slate-800 dark:text-slate-200">{todayTotalHours} Jam</strong> • <strong className="text-emerald-700 dark:text-emerald-400">Rp {todayTotalHonor.toLocaleString("id-ID")}</strong>
              </span>
              <button
                onClick={() => setIsAttendanceModalOpen(true)}
                className="font-bold text-sky-700 dark:text-sky-300 hover:underline flex items-center gap-1 cursor-pointer w-fit"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Tambah Sesi Lain Hari Ini</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="p-6 text-center space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-amber-100/70 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300 flex items-center justify-center mx-auto">
              <CalendarClock className="w-6 h-6" />
            </div>
            <div className="space-y-1">
              <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200">
                Belum Ada Sesi Mengajar Tercatat Hari Ini
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mx-auto">
                Sudah selesai mengajar atau siap memulai sesi hari ini? Tekan tombol di bawah untuk input presensi mengajar.
              </p>
            </div>
            <button
              onClick={() => setIsAttendanceModalOpen(true)}
              className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl ${themeColors.bg} ${themeColors.hover} text-white font-medium text-xs shadow-md ${themeColors.shadow} transition-all active:scale-95 cursor-pointer`}
            >
              <Plus className="w-4 h-4 stroke-[2.5]" />
              <span>Presensi Sesi Hari Ini</span>
            </button>
          </div>
        )}
      </div>

      {/* Modal Quick Attendance */}
      <TutorQuickAttendanceModal
        isOpen={isAttendanceModalOpen}
        onClose={() => setIsAttendanceModalOpen(false)}
        tutorUser={tutorUser}
        onSuccess={handleModalSuccess}
      />
    </div>
  );
}
