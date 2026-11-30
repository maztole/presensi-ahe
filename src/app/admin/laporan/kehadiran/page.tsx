"use client";

import React, { useState, useEffect } from "react";
import { useThemeCMS } from "@/context/ThemeContext";
import { FloatingNotice } from "@/components/ui/FloatingNotice";
import {
  FileSpreadsheet,
  Download,
  Printer,
  Calendar,
  CheckCircle2,
  TrendingUp,
  Search,
  GraduationCap,
  Clock,
  Loader2,
} from "lucide-react";

interface TutorReportItem {
  id: string;
  nip: string;
  name: string;
  specialization: string;
  totalSessions: number;
  totalHours: number;
  hadir: number;
  tidak_hadir: number;
  attendanceRate: number;
}

export default function AttendanceReportPage() {
  const { themeColors } = useThemeCMS();
  const [tutorData, setTutorData] = useState<TutorReportItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const currentDate = new Date();
  const defaultMonthStr = `${currentDate.getFullYear()}-${String(currentDate.getMonth() + 1).padStart(2, "0")}`;
  const [selectedMonth, setSelectedMonth] = useState(defaultMonthStr);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    const fetchReportData = async () => {
      setLoading(true);
      try {
        const res = await fetch(`/api/reports/kehadiran?month=${selectedMonth}`);
        const json = await res.json();
        if (json.success) {
          setTutorData(json.data || []);
        }
      } catch (err) {
        console.error("Gagal mengambil data laporan:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchReportData();
  }, [selectedMonth]);

  const filteredTutors = tutorData.filter((item) => {
    const matchSearch =
      item.name.toLowerCase().includes(search.toLowerCase()) ||
      item.nip.includes(search) ||
      item.specialization.toLowerCase().includes(search.toLowerCase());
    return matchSearch;
  });

  const exportCSV = () => {
    const headers = ["NIP", "Nama Tentor", "Mata Pelajaran", "Total Sesi", "Total Jam Mengajar", "Hadir", "Tidak Hadir", "Persentase Kehadiran (%)"];
    const rows = filteredTutors.map((item) => [
      `"${item.nip}"`,
      `"${item.name}"`,
      `"${item.specialization}"`,
      item.totalSessions,
      `${item.totalHours} Jam`,
      item.hadir,
      item.tidak_hadir,
      `"${item.attendanceRate}%"`,
    ]);

    const csvContent =
      "data:text/csv;charset=utf-8," +
      [headers.join(","), ...rows.map((e) => e.join(","))].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `laporan_kehadiran_tentor_${selectedMonth}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    setNotice("Laporan Kehadiran Tentor CSV berhasil diunduh!");
    setTimeout(() => setNotice(null), 3000);
  };

  const handlePrint = () => {
    window.print();
  };

  const avgAttendance =
    filteredTutors.length > 0
      ? (
          filteredTutors.reduce((acc, curr) => acc + curr.attendanceRate, 0) /
          filteredTutors.length
        ).toFixed(1)
      : "0";

  const totalTeachingHours = filteredTutors.reduce((acc, curr) => acc + curr.totalHours, 0);

  return (
    <div className="space-y-6">
      {/* Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm print:hidden">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <div
              className={`w-8 h-8 rounded-xl ${themeColors.bg} text-white flex items-center justify-center`}
            >
              <FileSpreadsheet size={18} />
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-800 dark:text-slate-100">
              Laporan Rekap Kehadiran Tentor
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            Rekap persentase kehadiran bulanan tentor dan evaluasi jam mengajar.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={handlePrint}
            className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-200 font-semibold text-xs sm:text-sm transition-all"
          >
            <Printer size={15} />
            <span>Cetak / PDF</span>
          </button>
          <button
            onClick={exportCSV}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs sm:text-sm shadow-md transition-all active:scale-95 cursor-pointer"
          >
            <Download size={15} />
            <span>Download Excel / CSV</span>
          </button>
        </div>
      </div>

      {/* Floating Notice - tidak mengubah layout */}
      <FloatingNotice
        notice={notice}
        onClose={() => setNotice(null)}
        duration={3500}
      />

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 print:hidden">
        <div className="p-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xs">
          <div className="flex items-center justify-between text-slate-500 text-xs mb-2">
            <span>Rata-Rata Kehadiran Tentor</span>
            <TrendingUp size={16} className="text-emerald-500" />
          </div>
          <div className="text-2xl font-bold text-slate-800 dark:text-slate-100">
            {avgAttendance}%
          </div>
          <span className="text-[11px] text-emerald-600 font-medium">
            Kategori Sangat Baik (&gt;85%)
          </span>
        </div>

        <div className="p-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xs">
          <div className="flex items-center justify-between text-slate-500 text-xs mb-2">
            <span>Total Jam Mengajar</span>
            <Clock size={16} className="text-blue-500" />
          </div>
          <div className="text-2xl font-bold text-slate-800 dark:text-slate-100">
            {totalTeachingHours} Jam
          </div>
          <span className="text-[11px] text-slate-400 font-medium">
            Akumulasi jam mengajar bulan ini
          </span>
        </div>

        <div className="p-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xs">
          <div className="flex items-center justify-between text-slate-500 text-xs mb-2">
            <span>Kehadiran Sempurna (100%)</span>
            <CheckCircle2 size={16} className="text-purple-500" />
          </div>
          <div className="text-2xl font-bold text-purple-600 dark:text-purple-400">
            {filteredTutors.filter((t) => t.attendanceRate === 100).length} Tentor
          </div>
          <span className="text-[11px] text-slate-400 font-medium">
            Tanpa izin atau ketidakhadiran
          </span>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs print:hidden">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari nama tentor, NIP, atau mata pelajaran..."
            className="w-full pl-10 pr-4 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs sm:text-sm focus:outline-hidden focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div className="flex items-center gap-2">
          <Calendar size={16} className="text-slate-400 shrink-0" />
          <input
            type="month"
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
            className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs sm:text-sm focus:outline-hidden focus:ring-2 focus:ring-blue-500 font-medium"
          />
        </div>
      </div>

      {/* Report Table */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-xs">
        {loading ? (
          <div className="py-20 flex flex-col items-center justify-center text-slate-400 gap-3">
            <Loader2 className="w-8 h-8 animate-spin text-blue-500" />
            <span className="text-xs font-medium">Memuat rekap kehadiran tentor...</span>
          </div>
        ) : filteredTutors.length === 0 ? (
          <div className="py-20 text-center text-slate-400 text-sm">
            Tidak ada data presensi tentor yang ditemukan untuk periode ini.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-slate-600 dark:text-slate-300">
              <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-700 dark:text-slate-300 text-xs uppercase font-semibold border-b border-slate-200 dark:border-slate-800">
                <tr>
                  <th className="px-5 py-3.5">Tentor</th>
                  <th className="px-5 py-3.5">Spesialisasi</th>
                  <th className="px-5 py-3.5 text-center">Total Sesi</th>
                  <th className="px-5 py-3.5 text-center">Total Jam</th>
                  <th className="px-5 py-3.5 text-center">Hadir</th>
                  <th className="px-5 py-3.5 text-center">Tidak Hadir</th>
                  <th className="px-5 py-3.5 text-center">Persentase</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {filteredTutors.map((t) => (
                  <tr key={t.id} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40 transition-colors">
                    <td className="px-5 py-4">
                      <div className="font-semibold text-slate-800 dark:text-slate-100 flex items-center gap-2">
                        <GraduationCap size={16} className="text-purple-500 shrink-0" />
                        <span>{t.name}</span>
                      </div>
                      <div className="text-xs text-slate-400 pl-6">NIP: {t.nip}</div>
                    </td>
                    <td className="px-5 py-4 text-xs font-medium">{t.specialization}</td>
                    <td className="px-5 py-4 text-center font-bold text-slate-800 dark:text-slate-100">
                      {t.totalSessions}
                    </td>
                    <td className="px-5 py-4 text-center font-semibold text-blue-600 dark:text-blue-400">
                      {t.totalHours} Jam
                    </td>
                    <td className="px-5 py-4 text-center text-emerald-600 font-semibold">{t.hadir}</td>
                    <td className="px-5 py-4 text-center text-rose-500 font-semibold">{t.tidak_hadir}</td>
                    <td className="px-5 py-4 text-center">
                      <span
                        className={`inline-block px-2.5 py-1 rounded-full text-xs font-bold ${
                          t.attendanceRate >= 85
                            ? "bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800"
                            : t.attendanceRate >= 70
                            ? "bg-amber-50 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400 border border-amber-200 dark:border-amber-800"
                            : "bg-rose-50 dark:bg-rose-950/50 text-rose-600 dark:text-rose-400 border border-rose-200 dark:border-rose-800"
                        }`}
                      >
                        {t.attendanceRate}%
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
