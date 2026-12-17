"use client";

import React, { useState, useEffect } from "react";
import { useThemeCMS } from "@/context/ThemeContext";
import { FloatingNotice } from "@/components/ui/FloatingNotice";
import {
  UserCheck,
  Search,
  CalendarDays,
  Clock,
  Plus,
  Loader2,
  X,
  Send,
} from "lucide-react";

interface TutorAttendanceRecord {
  id: string;
  tutorId: string;
  tutorName: string;
  branchId?: string;
  branchName?: string;
  sessionTopic?: string;
  gradeLevel?: string;
  teachingHours: number;
  date: string;
  fullDateFormatted?: string;
  timeIn?: string;
  timeOut?: string;
  timeDisplay?: string;
  status: string;
  notes?: string;
}

export default function TutorAttendancePage() {
  const { themeColors } = useThemeCMS();
  const [attendances, setAttendances] = useState<TutorAttendanceRecord[]>([]);
  const [branches, setBranches] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [selectedDate, setSelectedDate] = useState(
    new Date().toISOString().split("T")[0]
  );
  const [tutorUser, setTutorUser] = useState<any>(null);
  const [notice, setNotice] = useState<string | null>(null);

  // Modal Input Presensi
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [selectedBranchId, setSelectedBranchId] = useState("");
  const [gradeLevels, setGradeLevels] = useState<string[]>(["SD", "SMP", "SMA"]);
  const [gradeLevel, setGradeLevel] = useState("SMA");
  const [attendanceDate, setAttendanceDate] = useState(
    new Date().toISOString().split("T")[0]
  );
  const [startTime, setStartTime] = useState("16:00");
  const [endTime, setEndTime] = useState("17:30");

  useEffect(() => {
    try {
      const sess = localStorage.getItem("user_session");
      if (sess) {
        setTutorUser(JSON.parse(sess));
      }
    } catch {}
  }, []);

  const fetchBranches = async () => {
    try {
      const [resBranches, resRates] = await Promise.all([
        fetch("/api/branches"),
        fetch("/api/financial-rates", { cache: "no-store" }).catch(() => null),
      ]);
      const json = await resBranches.json();
      if (json.success && Array.isArray(json.data)) {
        setBranches(json.data);
        if (json.data.length > 0 && !selectedBranchId) {
          setSelectedBranchId(json.data[0].id);
        }
      }
      if (resRates) {
        const ratesJson = await resRates.json().catch(() => null);
        if (ratesJson?.success && Array.isArray(ratesJson.data?.gradeLevels) && ratesJson.data.gradeLevels.length > 0) {
          setGradeLevels(ratesJson.data.gradeLevels);
          setGradeLevel((prev) =>
            ratesJson.data.gradeLevels.includes(prev) ? prev : ratesJson.data.gradeLevels[0]
          );
        }
      }
    } catch (e) {
      console.error(e);
    }
  };

  const fetchAttendances = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/tutor-attendances?date=${selectedDate}`, {
        cache: "no-store",
      });
      const data = await res.json();
      if (data.success && Array.isArray(data.data)) {
        let list = data.data;
        if (tutorUser?.name) {
          const nameLower = tutorUser.name.toLowerCase().trim();
          list = list.filter(
            (a: any) =>
              (a.tutorName && a.tutorName.toLowerCase().trim().includes(nameLower)) ||
              (a.tutorId && tutorUser.id && a.tutorId === tutorUser.id)
          );
        }
        setAttendances(list);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBranches();
  }, []);

  useEffect(() => {
    fetchAttendances();
  }, [selectedDate, tutorUser]);

  const handleSubmitAttendance = async (e: React.FormEvent) => {
    e.preventDefault();

    setSubmitting(true);
    try {
      const startParts = startTime.split(":").map(Number);
      const endParts = endTime.split(":").map(Number);
      let diffHours = 1.5;
      if (startParts.length === 2 && endParts.length === 2) {
        const startMins = startParts[0] * 60 + startParts[1];
        const endMins = endParts[0] * 60 + endParts[1];
        if (endMins > startMins) {
          diffHours = parseFloat(((endMins - startMins) / 60).toFixed(1));
        }
      }

      const res = await fetch("/api/tutor-attendances", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tutorId: tutorUser?.id || undefined,
          tutorName: tutorUser?.name || "Tentor",
          branchId: selectedBranchId,
          date: attendanceDate,
          startTime,
          endTime,
          gradeLevel,
          teachingHours: diffHours,
          status: "HADIR",
        }),
      });

      const json = await res.json();
      if (json.success) {
        setNotice("Presensi mengajar berhasil dicatat dan diverifikasi!");
        setIsModalOpen(false);
        fetchAttendances();
        setTimeout(() => setNotice(null), 3000);
      } else {
        alert(json.error || "Gagal mencatat presensi");
      }
    } catch (e) {
      console.error(e);
      alert("Terjadi kesalahan saat menyimpan presensi");
    } finally {
      setSubmitting(false);
    }
  };

  const filteredAttendances = attendances.filter((item) => {
    const q = search.toLowerCase();
    const matchSearch =
      item.branchName?.toLowerCase().includes(q) ||
      item.gradeLevel?.toLowerCase().includes(q) ||
      item.sessionTopic?.toLowerCase().includes(q);
    return matchSearch;
  });

  const totalTodayHours = filteredAttendances.reduce((acc, curr) => acc + (curr.teachingHours || 0), 0);

  return (
    <div className="space-y-5">
      {/* Top Banner */}
      <div className="flex flex-col gap-4 bg-white dark:bg-slate-900 p-5 sm:p-6 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-xs">
        <div className="flex items-start gap-3">
          <div className={`w-10 h-10 rounded-2xl ${themeColors.bg} text-white flex items-center justify-center shrink-0 shadow-sm`}>
            <UserCheck size={20} />
          </div>
          <div className="min-w-0 flex-1">
            <h1 className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-slate-100 tracking-tight leading-snug">
              Presensi Mengajar Saya
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 leading-relaxed">
              Catat kehadiran dan durasi sesi pembelajaran untuk klaim honor mengajar.
            </p>
          </div>
        </div>

        <button
          onClick={() => setIsModalOpen(true)}
          className={`w-full sm:w-auto sm:self-start inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl ${themeColors.bg} hover:opacity-90 text-white font-semibold text-xs sm:text-sm shadow-md transition-all active:scale-95 cursor-pointer whitespace-nowrap shrink-0`}
        >
          <Plus size={16} className="shrink-0" />
          <span>Catat Sesi Mengajar</span>
        </button>
      </div>

      {/* Floating Notifikasi - tidak mengubah layout web */}
      <FloatingNotice
        notice={notice}
        onClose={() => setNotice(null)}
        duration={3500}
      />

      {/* Overview Cards */}
      <div className="grid grid-cols-3 gap-3">
        <div className="p-3.5 sm:p-4 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl shadow-xs flex flex-col justify-between">
          <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 leading-snug">
            Total Sesi
          </span>
          <div className="text-lg sm:text-xl font-extrabold text-purple-600 dark:text-purple-400 whitespace-nowrap my-1">
            {filteredAttendances.length} Sesi
          </div>
          <span className="text-[10px] sm:text-[11px] text-slate-400 leading-tight">
            Terverifikasi
          </span>
        </div>

        <div className="p-3.5 sm:p-4 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl shadow-xs flex flex-col justify-between">
          <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 leading-snug">
            Total Jam
          </span>
          <div className="text-lg sm:text-xl font-extrabold text-blue-600 dark:text-blue-400 whitespace-nowrap my-1">
            {totalTodayHours} Jam
          </div>
          <span className="text-[10px] sm:text-[11px] text-slate-400 leading-tight">
            Untuk honor
          </span>
        </div>

        <div className="p-3.5 sm:p-4 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl shadow-xs flex flex-col justify-between">
          <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 leading-snug">
            Kehadiran
          </span>
          <div className="text-lg sm:text-xl font-extrabold text-emerald-600 dark:text-emerald-400 whitespace-nowrap my-1">
            {filteredAttendances.filter((a) => a.status === "HADIR").length} Hadir
          </div>
          <span className="text-[10px] sm:text-[11px] text-emerald-600 dark:text-emerald-400 font-medium leading-tight">
            Tercatat sistem
          </span>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-white dark:bg-slate-900 p-3.5 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari cabang atau jenjang..."
            className="w-full pl-9 pr-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-800 dark:text-slate-200 focus:outline-hidden focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div className="flex items-center gap-2">
          <CalendarDays size={16} className="text-slate-400 shrink-0" />
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-800 dark:text-slate-200 focus:outline-hidden focus:ring-2 focus:ring-blue-500 font-medium"
          />
        </div>
      </div>

      {/* Attendance Log Table */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          {loading ? (
            <div className="p-8 text-center text-slate-400 flex items-center justify-center gap-2">
              <Loader2 className="w-5 h-5 animate-spin" />
              <span>Memuat data presensi...</span>
            </div>
          ) : (
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 uppercase font-semibold">
                <tr>
                  <th className="px-4 py-3.5 whitespace-nowrap">Tanggal &amp; Waktu</th>
                  <th className="px-3.5 py-3.5 whitespace-nowrap">Cabang</th>
                  <th className="px-3.5 py-3.5 text-center whitespace-nowrap">Jenjang</th>
                  <th className="px-3.5 py-3.5 text-center whitespace-nowrap">Durasi</th>
                  <th className="px-4 py-3.5 text-center whitespace-nowrap">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {filteredAttendances.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-5 py-8 text-center text-slate-400">
                      Belum ada sesi mengajar yang dicatat pada tanggal ini. Klik &quot;Catat Sesi Mengajar&quot; di atas untuk melakukan check-in!
                    </td>
                  </tr>
                ) : (
                  filteredAttendances.map((item) => (
                    <tr key={item.id} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40 transition-colors">
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <div className="font-semibold text-slate-800 dark:text-slate-100">
                          {item.fullDateFormatted || item.date}
                        </div>
                        <div className="text-[11px] text-slate-400 flex items-center gap-1 font-mono mt-0.5">
                          <Clock size={11} /> {item.timeDisplay || item.timeIn || "-"}
                        </div>
                      </td>
                      <td className="px-3.5 py-3.5 text-slate-600 dark:text-slate-300">
                        {item.branchName || "-"}
                      </td>
                      <td className="px-3.5 py-3.5 text-center whitespace-nowrap">
                        <span className="inline-block px-2 py-0.5 rounded text-[11px] font-semibold bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 border border-blue-200 dark:border-blue-800">
                          {item.gradeLevel || "SMA"}
                        </span>
                      </td>
                      <td className="px-3.5 py-3.5 text-center font-bold text-slate-700 dark:text-slate-300 whitespace-nowrap">
                        {item.teachingHours || 0} Jam
                      </td>
                      <td className="px-4 py-3.5 text-center whitespace-nowrap">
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
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Modal Catat Presensi Mengajar */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 w-full max-w-lg shadow-2xl relative">
            <button
              onClick={() => setIsModalOpen(false)}
              className="absolute top-5 right-5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
            >
              <X size={20} />
            </button>

            <div className="flex items-center gap-2 mb-4">
              <div className={`w-8 h-8 rounded-xl ${themeColors.bg} text-white flex items-center justify-center`}>
                <Plus size={18} />
              </div>
              <div>
                <h3 className="font-bold text-base text-slate-800 dark:text-slate-100">
                  Catat Sesi Mengajar
                </h3>
                <p className="text-xs text-slate-500">
                  Presensi mengajar mandiri oleh tentor
                </p>
              </div>
            </div>

            <form onSubmit={handleSubmitAttendance} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Cabang Bimbel
                </label>
                <select
                  value={selectedBranchId}
                  onChange={(e) => setSelectedBranchId(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-800 dark:text-slate-200 focus:outline-hidden focus:ring-2 focus:ring-blue-500"
                  required
                >
                  {branches.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.name} ({b.city || "Cabang"})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Tanggal Mengajar
                  </label>
                  <input
                    type="date"
                    value={attendanceDate}
                    onChange={(e) => setAttendanceDate(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-800 dark:text-slate-200 focus:outline-hidden focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Jenjang Pembelajaran
                  </label>
                  <select
                    value={gradeLevel}
                    onChange={(e) => setGradeLevel(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-800 dark:text-slate-200 focus:outline-hidden focus:ring-2 focus:ring-blue-500"
                  >
                    {gradeLevels.map((lvl) => (
                      <option key={lvl} value={lvl}>
                        {lvl}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Jam Mulai Sesi
                  </label>
                  <input
                    type="time"
                    value={startTime}
                    onChange={(e) => setStartTime(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-800 dark:text-slate-200 focus:outline-hidden focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Jam Selesai Sesi
                  </label>
                  <input
                    type="time"
                    value={endTime}
                    onChange={(e) => setEndTime(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-800 dark:text-slate-200 focus:outline-hidden focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold text-white ${themeColors.bg} hover:opacity-90 disabled:opacity-50`}
                >
                  {submitting ? (
                    <Loader2 size={14} className="animate-spin" />
                  ) : (
                    <Send size={14} />
                  )}
                  <span>Simpan Presensi</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
