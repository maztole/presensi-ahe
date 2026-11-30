"use client";

import React, { useState, useEffect } from "react";
import { useThemeCMS } from "@/context/ThemeContext";
import {
  History,
  Search,
  Filter,
  Download,
  CheckCircle2,
  GraduationCap,
  Calendar,
  Loader2,
  Clock,
  BookOpen,
} from "lucide-react";

export default function AttendanceHistoryPage() {
  const { themeColors } = useThemeCMS();
  const [tutorAttendances, setTutorAttendances] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [monthFilter, setMonthFilter] = useState(() => new Date().toISOString().slice(0, 7));
  const [downloadSuccess, setDownloadSuccess] = useState(false);

  useEffect(() => {
    fetchData();
  }, [monthFilter]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const resTutor = await fetch(`/api/tutor-attendances?month=${monthFilter || ""}`);
      const dataTutor = await resTutor.json();
      if (dataTutor.success && dataTutor.data) {
        setTutorAttendances(dataTutor.data);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const filteredTentor = tutorAttendances.filter((item) => {
    const matchSearch =
      item.tutorName?.toLowerCase().includes(search.toLowerCase()) ||
      item.sessionTopic?.toLowerCase().includes(search.toLowerCase()) ||
      item.branchName?.toLowerCase().includes(search.toLowerCase()) ||
      item.notes?.toLowerCase().includes(search.toLowerCase());
    const matchStatus = statusFilter === "ALL" || item.status === statusFilter;
    return matchSearch && matchStatus;
  });

  const exportToCSV = () => {
    const headers = [
      "Nama Tentor",
      "Cabang",
      "Hari & Tanggal",
      "Waktu Sesi",
      "Jenjang",
      "Durasi Mengajar",
      "Materi / Topik",
      "Status",
      "Catatan",
    ];
    const rows = filteredTentor.map((item) => [
      `"${item.tutorName}"`,
      `"${item.branchName || "-"}"`,
      `"${item.fullDateFormatted || item.date || "-"}"`,
      `"${item.timeDisplay || item.timeIn || "-"}"`,
      `"${item.gradeLevel || "-"}"`,
      `"${item.teachingHours || 0} Jam"`,
      `"${item.sessionTopic || "-"}"`,
      `"${item.status}"`,
      `"${item.notes || "-"}"`,
    ]);

    const csvContent =
      "data:text/csv;charset=utf-8," +
      [headers.join(","), ...rows.map((e) => e.join(","))].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `riwayat_presensi_tentor_${monthFilter || new Date().toISOString().slice(0, 7)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    setDownloadSuccess(true);
    setTimeout(() => setDownloadSuccess(false), 3000);
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <div className={`w-8 h-8 rounded-xl ${themeColors.bg} text-white flex items-center justify-center`}>
              <History size={18} />
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-800 dark:text-slate-100">
              Riwayat Presensi Tentor
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            Daftar lengkap riwayat aktivitas presensi mengajar tentor di semua cabang.
          </p>
        </div>

        <button
          onClick={exportToCSV}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs sm:text-sm shadow-md transition-all active:scale-95 cursor-pointer"
        >
          <Download size={16} />
          <span>Download Rekap CSV</span>
        </button>
      </div>

      {downloadSuccess && (
        <div className="p-3 bg-emerald-500 text-white rounded-2xl text-xs font-semibold flex items-center gap-2 shadow-lg animate-in fade-in">
          <CheckCircle2 size={16} />
          <span>File riwayat presensi tentor CSV berhasil diunduh!</span>
        </div>
      )}

      {/* Filter & Search */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari nama tentor, topik, atau cabang..."
            className="w-full pl-9 pr-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-800 dark:text-slate-200 focus:outline-hidden focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div className="flex items-center gap-2">
          <Calendar size={15} className="text-slate-400 shrink-0" />
          <input
            type="month"
            value={monthFilter}
            onChange={(e) => setMonthFilter(e.target.value)}
            className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-800 dark:text-slate-200 focus:outline-hidden focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div className="flex items-center gap-2">
          <Filter size={15} className="text-slate-400 shrink-0" />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-800 dark:text-slate-200 focus:outline-hidden focus:ring-2 focus:ring-blue-500"
          >
            <option value="ALL">Semua Status</option>
            <option value="HADIR">Hadir</option>
            <option value="TIDAK_HADIR">Tidak Hadir</option>
          </select>
        </div>
      </div>

      {/* History Table */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          {loading ? (
            <div className="p-8 text-center text-slate-400 flex items-center justify-center gap-2">
              <Loader2 className="w-5 h-5 animate-spin" />
              <span>Memuat data riwayat...</span>
            </div>
          ) : (
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 uppercase font-semibold">
                <tr>
                  <th className="px-5 py-3.5">Tentor</th>
                  <th className="px-4 py-3.5">Cabang</th>
                  <th className="px-4 py-3.5">Hari & Tanggal</th>
                  <th className="px-4 py-3.5">Waktu Sesi</th>
                  <th className="px-4 py-3.5 text-center">Jenjang & Jam</th>
                  <th className="px-4 py-3.5">Topik / Materi</th>
                  <th className="px-4 py-3.5 text-center">Status</th>
                  <th className="px-5 py-3.5">Catatan</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {filteredTentor.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="px-5 py-8 text-center text-slate-400">
                      Tidak ada riwayat presensi tentor yang ditemukan.
                    </td>
                  </tr>
                ) : (
                  filteredTentor.map((item) => (
                    <tr key={item.id} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40 transition-colors">
                      <td className="px-5 py-4">
                        <div className="font-semibold text-slate-800 dark:text-slate-100 flex items-center gap-1.5">
                          <GraduationCap size={15} className="text-purple-500 shrink-0" />
                          <span>{item.tutorName}</span>
                        </div>
                      </td>
                      <td className="px-4 py-4 text-slate-600 dark:text-slate-300">
                        {item.branchName || "-"}
                      </td>
                      <td className="px-4 py-4 text-slate-600 dark:text-slate-300">
                        {item.fullDateFormatted || item.date}
                      </td>
                      <td className="px-4 py-4 text-slate-600 dark:text-slate-300 font-mono">
                        <div className="flex items-center gap-1">
                          <Clock size={13} className="text-slate-400" />
                          <span>{item.timeDisplay || item.timeIn || "-"}</span>
                        </div>
                      </td>
                      <td className="px-4 py-4 text-center">
                        <span className="inline-block px-2 py-0.5 rounded text-[11px] font-semibold bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 border border-blue-200 dark:border-blue-800">
                          {item.gradeLevel || "SMA"} &bull; {item.teachingHours || 0} Jam
                        </span>
                      </td>
                      <td className="px-4 py-4 text-slate-700 dark:text-slate-200 font-medium max-w-xs truncate">
                        <div className="flex items-center gap-1">
                          <BookOpen size={13} className="text-emerald-500 shrink-0" />
                          <span className="truncate">{item.sessionTopic || "-"}</span>
                        </div>
                      </td>
                      <td className="px-4 py-4 text-center">
                        <span
                          className={`inline-block px-2.5 py-1 rounded-full text-[10px] font-bold ${
                            item.status === "HADIR"
                              ? "bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800"
                              : "bg-rose-50 dark:bg-rose-950/50 text-rose-600 dark:text-rose-400 border border-rose-200 dark:border-rose-800"
                          }`}
                        >
                          {item.status === "HADIR" ? "Hadir" : "Tidak Hadir"}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-slate-500 max-w-xs truncate text-[11px]">
                        {item.notes || "-"}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
