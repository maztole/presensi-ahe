"use client";

import React, { useState, useEffect } from "react";
import { StatCard } from "@/components/dashboard/StatCard";
import { TodaySchedule } from "@/components/dashboard/TodaySchedule";
import { RecentAttendance } from "@/components/dashboard/RecentAttendance";
import { WeeklyAttendanceTrend } from "@/components/dashboard/WeeklyAttendanceTrend";
import { AttendanceStatusDistribution } from "@/components/dashboard/AttendanceStatusDistribution";
import { ManualAttendanceModal } from "@/components/modals/ManualAttendanceModal";
import { AddTutorModal } from "@/components/modals/AddTutorModal";
import { ThemeCustomizerModal } from "@/components/cms/ThemeCustomizerModal";
import {
  GraduationCap,
  Building2,
  Percent,
  CalendarCheck,
} from "lucide-react";

export default function AdminDashboardPage() {
  const [isManualModalOpen, setIsManualModalOpen] = useState(false);
  const [isAddUserModalOpen, setIsAddUserModalOpen] = useState(false);
  const [isThemeModalOpen, setIsThemeModalOpen] = useState(false);

  // Dynamic counts state
  const [todaySessionCount, setTodaySessionCount] = useState<number | null>(null);
  const [tutorCount, setTutorCount] = useState<number | null>(null);
  const [branchCount, setBranchCount] = useState<number | null>(null);
  const [attendanceRate, setAttendanceRate] = useState<string>("100%");

  const loadDashboardMetrics = async () => {
    try {
      const [resTutors, resBranches, resAttendances] = await Promise.all([
        fetch("/api/tutors", { cache: "no-store" }).then((r) => r.json()).catch(() => null),
        fetch("/api/branches", { cache: "no-store" }).then((r) => r.json()).catch(() => null),
        fetch("/api/tutor-attendances", { cache: "no-store" }).then((r) => r.json()).catch(() => null),
      ]);

      if (resTutors?.data && Array.isArray(resTutors.data)) {
        setTutorCount(resTutors.data.length);
      }

      if (resBranches?.data && Array.isArray(resBranches.data)) {
        setBranchCount(resBranches.data.length);
      }

      if (resAttendances?.data && Array.isArray(resAttendances.data)) {
        const today = new Date().toISOString().split("T")[0];
        const todayAtts = resAttendances.data.filter((a: any) => {
          const attDate = a.date ? new Date(a.date).toISOString().split("T")[0] : "";
          return attDate === today;
        });
        setTodaySessionCount(todayAtts.length);

        if (resAttendances.data.length > 0) {
          const hadirCount = resAttendances.data.filter((a: any) => a.status === "HADIR").length;
          const rate = Math.round((hadirCount / resAttendances.data.length) * 100);
          setAttendanceRate(`${rate}%`);
        }
      }
    } catch (e) {
      console.error("Gagal memuat metrik dashboard:", e);
    }
  };

  useEffect(() => {
    loadDashboardMetrics();
  }, []);

  return (
    <div className="space-y-6">
      {/* Metrik Utama (Overview Cards) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Tentor Aktif"
          value={tutorCount !== null ? `${tutorCount} Tentor` : "Memuat..."}
          subtitle="Tentor aktif mengajar"
          isPositive={true}
          icon={GraduationCap}
          colorVariant="violet"
        />
        <StatCard
          title="Total Cabang"
          value={branchCount !== null ? `${branchCount} Cabang` : "Memuat..."}
          subtitle="Cabang les aktif"
          icon={Building2}
          colorVariant="blue"
        />
        <StatCard
          title="Sesi Hari Ini"
          value={todaySessionCount !== null ? `${todaySessionCount} Sesi` : "Memuat..."}
          subtitle="Presensi mengajar tercatat hari ini"
          isPositive={true}
          icon={CalendarCheck}
          colorVariant="amber"
        />
        <StatCard
          title="Tingkat Kehadiran"
          value={attendanceRate}
          subtitle="Berdasarkan rekap presensi tentor"
          isPositive={true}
          icon={Percent}
          colorVariant="emerald"
        />
      </div>

      {/* Visualisasi Data (Grafik) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <WeeklyAttendanceTrend />
        </div>
        <div>
          <AttendanceStatusDistribution />
        </div>
      </div>

      {/* Pemantauan Harian & Live Data */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <TodaySchedule />
        <RecentAttendance />
      </div>

      {/* Modals */}
      <ManualAttendanceModal
        isOpen={isManualModalOpen}
        onClose={() => setIsManualModalOpen(false)}
        onSave={() => loadDashboardMetrics()}
      />
      <AddTutorModal
        isOpen={isAddUserModalOpen}
        onClose={() => setIsAddUserModalOpen(false)}
        onSave={() => loadDashboardMetrics()}
      />
      <ThemeCustomizerModal
        isOpen={isThemeModalOpen}
        onClose={() => setIsThemeModalOpen(false)}
      />
    </div>
  );
}
