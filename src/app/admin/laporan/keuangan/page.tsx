"use client";

import React, { useState, useEffect } from "react";
import { useThemeCMS } from "@/context/ThemeContext";
import { FloatingNotice } from "@/components/ui/FloatingNotice";
import {
  Receipt,
  Download,
  Printer,
  DollarSign,
  TrendingUp,
  Search,
  Loader2,
  Calendar,
} from "lucide-react";

interface HonorItem {
  id: string;
  tutorName: string;
  specialization: string;
  sessionsByGrade?: Record<string, number>;
  sessionsSD: number;
  sessionsSMP: number;
  sessionsSMA: number;
  totalSessions: number;
  totalHonor: number;
  status: "LUNAS" | "PENDING";
}

export default function FinancialReportPage() {
  const { themeColors } = useThemeCMS();
  const [honors, setHonors] = useState<HonorItem[]>([]);
  const [gradeLevels, setGradeLevels] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [notice, setNotice] = useState<string | null>(null);
  const currentDate = new Date();
  const defaultMonthStr = `${currentDate.getFullYear()}-${String(currentDate.getMonth() + 1).padStart(2, "0")}`;
  const [selectedMonth, setSelectedMonth] = useState(defaultMonthStr);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const res = await fetch(`/api/reports/keuangan?month=${selectedMonth}`);
        const honorJson = await res.json();
        if (honorJson.success) {
          setHonors(honorJson.data || []);
          setGradeLevels(
            Array.isArray(honorJson.gradeLevels)
              ? honorJson.gradeLevels
              : ["SD", "SMP", "SMA"]
          );
        }
      } catch (err) {
        console.error("Gagal mengambil laporan keuangan:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [selectedMonth]);

  const toggleHonorStatus = async (id: string) => {
    if (!confirm("Yakin ingin mengubah status honor ini?")) return;
    const target = honors.find((h) => h.id === id);
    if (!target) return;
    const newStatus = target.status === "LUNAS" ? "PENDING" : "LUNAS";
    setHonors((prev) => prev.map((h) => (h.id === id ? { ...h, status: newStatus } : h)));
    try {
      const res = await fetch("/api/reports/keuangan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type: "honor", id, month: selectedMonth, status: newStatus }),
      });
      const json = await res.json();
      if (!json.success) throw new Error(json.error || "Gagal menyimpan");
      setNotice(`Status honor ${target.tutorName} diubah menjadi ${newStatus}`);
      setTimeout(() => setNotice(null), 3000);
    } catch (err) {
      setHonors((prev) => prev.map((h) => (h.id === id ? { ...h, status: target.status } : h)));
      setNotice("Gagal menyimpan status honor ke database");
      setTimeout(() => setNotice(null), 3000);
    }
  };

  const filteredHonors = honors.filter((h) =>
    h.tutorName.toLowerCase().includes(search.toLowerCase()) ||
    h.specialization.toLowerCase().includes(search.toLowerCase())
  );

  const totalHonorExpense = filteredHonors.reduce((acc, curr) => acc + curr.totalHonor, 0);
  const totalSessionsAll = filteredHonors.reduce((acc, curr) => acc + curr.totalSessions, 0);
  const lunasCount = filteredHonors.filter((h) => h.status === "LUNAS").length;
  const pendingCount = filteredHonors.filter((h) => h.status === "PENDING").length;

  const displayGrades = gradeLevels.length > 0 ? gradeLevels : ["SD", "SMP", "SMA"];

  const exportFinancialCSV = () => {
    const headers = [
      "Nama Tentor",
      ...displayGrades.map((g) => `Sesi ${g}`),
      "Total Sesi",
      "Total Honor",
      "Status",
    ];
    const rows = filteredHonors.map((h) => [
      `"${h.tutorName}"`,
      ...displayGrades.map((g) => h.sessionsByGrade?.[g] ?? 0),
      h.totalSessions,
      h.totalHonor,
      h.status,
    ]);

    const csvContent =
      "data:text/csv;charset=utf-8," +
      [headers.join(","), ...rows.map((e) => e.join(","))].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `laporan_honor_tentor_${selectedMonth}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    setNotice("Laporan Honor CSV berhasil diunduh!");
    setTimeout(() => setNotice(null), 3000);
  };

  return (
    <div className="space-y-6">
      {/* Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm print:hidden">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <div className={`w-8 h-8 rounded-xl ${themeColors.bg} text-white flex items-center justify-center`}>
              <Receipt size={18} />
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-800 dark:text-slate-100">
              Laporan Honor Tentor
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            Rekapitulasi pembayaran honor pengajar berbasis sesi mengajar per jenjang ({displayGrades.join(", ")}).
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={() => window.print()}
            className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-200 font-semibold text-xs sm:text-sm transition-all"
          >
            <Printer size={15} />
            <span>Cetak PDF</span>
          </button>
          <button
            onClick={exportFinancialCSV}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs sm:text-sm shadow-md transition-all active:scale-95"
          >
            <Download size={15} />
            <span>Download CSV</span>
          </button>
        </div>
      </div>

      {/* Floating Notice - tidak mengubah layout */}
      <FloatingNotice
        notice={notice}
        onClose={() => setNotice(null)}
        duration={3500}
      />

      {/* Overview Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 print:hidden">
        <div className="p-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xs">
          <span className="text-xs font-medium text-slate-500 block mb-1">
            Total Estimasi Honor Tentor
          </span>
          <div className="text-2xl font-bold text-purple-600 dark:text-purple-400">
            Rp {totalHonorExpense.toLocaleString("id-ID")}
          </div>
          <span className="text-[11px] text-slate-400">{filteredHonors.length} Tentor Terdata</span>
        </div>

        <div className="p-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xs">
          <span className="text-xs font-medium text-slate-500 block mb-1">
            Total Sesi Mengajar
          </span>
          <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">
            {totalSessionsAll} Sesi
          </div>
          <span className="text-[11px] text-slate-400">Akumulasi seluruh jenjang</span>
        </div>

        <div className="p-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xs">
          <span className="text-xs font-medium text-slate-500 block mb-1">
            Status Pembayaran
          </span>
          <div className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">
            {lunasCount} Lunas
          </div>
          <span className="text-[11px] text-amber-500 font-medium">
            {pendingCount} Menunggu Pembayaran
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
            placeholder="Cari nama tentor atau mata pelajaran..."
            className="w-full pl-9 pr-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-800 dark:text-slate-200 focus:outline-hidden focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div className="flex items-center gap-2">
          <Calendar size={15} className="text-slate-400 shrink-0" />
          <input
            type="month"
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
            className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-800 dark:text-slate-200 focus:outline-hidden focus:ring-2 focus:ring-blue-500"
          />
        </div>
      </div>

      {/* Table Content */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl overflow-hidden shadow-xs">
        <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h3 className="font-bold text-sm text-slate-800 dark:text-slate-100">
              Rekapitulasi Honor Pengajar / Tentor
            </h3>
            <p className="text-xs text-slate-500">
              Dihitung dari log mengajar per sesi sesuai konfigurasi tarif &bull; Periode: {selectedMonth}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-800 px-3 py-1.5 rounded-xl">
            {displayGrades.map((lvl, idx) => {
              const dotColors = ["bg-amber-500", "bg-blue-500", "bg-purple-500", "bg-emerald-500", "bg-rose-500"];
              return (
                <span key={lvl} className="inline-flex items-center gap-1.5">
                  <span className={`w-2 h-2 rounded-full ${dotColors[idx % dotColors.length]}`} />
                  {lvl}
                </span>
              );
            })}
          </div>
        </div>

        <div className="overflow-x-auto">
          {loading ? (
            <div className="p-8 text-center text-slate-400 flex items-center justify-center gap-2">
              <Loader2 className="w-5 h-5 animate-spin" />
              <span>Memuat data dari database...</span>
            </div>
          ) : (
            <table className="w-full text-left text-xs min-w-[640px]">
              <thead className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 uppercase font-semibold">
                <tr>
                  <th className="px-5 py-3.5">Nama Tentor</th>
                  {displayGrades.map((lvl) => (
                    <th key={lvl} className="px-3 py-3.5 text-center whitespace-nowrap">
                      Sesi {lvl}
                    </th>
                  ))}
                  <th className="px-4 py-3.5 text-center whitespace-nowrap">Total Sesi</th>
                  <th className="px-4 py-3.5 whitespace-nowrap">Total Honor</th>
                  <th className="px-5 py-3.5 text-right whitespace-nowrap">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {filteredHonors.length === 0 ? (
                  <tr>
                    <td colSpan={4 + displayGrades.length} className="text-center py-8 text-slate-400">
                      Tidak ada data honor tentor untuk periode ini.
                    </td>
                  </tr>
                ) : (
                  filteredHonors.map((h) => (
                    <tr key={h.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/50">
                      <td className="px-5 py-3.5">
                        <div className="font-semibold text-slate-800 dark:text-slate-200">
                          {h.tutorName}
                        </div>
                        <div className="text-[11px] text-slate-400">{h.specialization}</div>
                      </td>
                      {displayGrades.map((lvl, idx) => {
                        const textColors = [
                          "text-amber-600 dark:text-amber-400",
                          "text-blue-600 dark:text-blue-400",
                          "text-purple-600 dark:text-purple-400",
                          "text-emerald-600 dark:text-emerald-400",
                          "text-rose-600 dark:text-rose-400",
                        ];
                        return (
                          <td
                            key={lvl}
                            className={`px-3 py-3.5 text-center font-medium ${textColors[idx % textColors.length]}`}
                          >
                            {h.sessionsByGrade?.[lvl] ?? 0}
                          </td>
                        );
                      })}
                      <td className="px-4 py-3.5 text-center font-bold text-slate-700 dark:text-slate-300">
                        {h.totalSessions}
                      </td>
                      <td className="px-4 py-3.5 font-bold text-emerald-600 dark:text-emerald-400 whitespace-nowrap">
                        Rp {h.totalHonor.toLocaleString("id-ID")}
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <button
                          onClick={() => toggleHonorStatus(h.id)}
                          className={`px-3 py-1 rounded-full text-[10px] font-bold cursor-pointer transition-all ${
                            h.status === "LUNAS"
                              ? "bg-emerald-100 dark:bg-emerald-950/80 text-emerald-700 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-700 hover:bg-emerald-200"
                              : "bg-amber-100 dark:bg-amber-950/80 text-amber-700 dark:text-amber-300 border border-amber-300 dark:border-amber-700 hover:bg-amber-200"
                          }`}
                        >
                          {h.status === "LUNAS" ? "✓ Lunas" : "⏳ Pending"}
                        </button>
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
