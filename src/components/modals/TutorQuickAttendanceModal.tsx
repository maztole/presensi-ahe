"use client";

import React, { useState, useEffect } from "react";
import { X, Check, Clock, GraduationCap, Building2, Loader2 } from "lucide-react";
import { useThemeCMS } from "@/context/ThemeContext";

interface TutorQuickAttendanceModalProps {
  isOpen: boolean;
  onClose: () => void;
  tutorUser: any;
  onSuccess: () => void;
}

export function TutorQuickAttendanceModal({
  isOpen,
  onClose,
  tutorUser,
  onSuccess,
}: TutorQuickAttendanceModalProps) {
  const { themeColors } = useThemeCMS();
  const [branches, setBranches] = useState<any[]>([]);
  const [selectedBranchId, setSelectedBranchId] = useState("");
  const [gradeLevels, setGradeLevels] = useState<string[]>(["SD", "SMP", "SMA"]);
  const [gradeLevel, setGradeLevel] = useState("SMA");
  const [attendanceDate, setAttendanceDate] = useState(
    new Date().toISOString().split("T")[0]
  );
  const [startTime, setStartTime] = useState("16:00");
  const [endTime, setEndTime] = useState("17:30");
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setError(null);
      setLoading(true);
      Promise.all([
        fetch("/api/branches").then((r) => r.json()),
        fetch("/api/financial-rates", { cache: "no-store" }).then((r) => r.json()).catch(() => null),
      ])
        .then(([res, ratesRes]) => {
          if (res.success && Array.isArray(res.data)) {
            setBranches(res.data);
            if (res.data.length > 0 && !selectedBranchId) {
              setSelectedBranchId(res.data[0].id);
            }
          }
          if (ratesRes?.success && Array.isArray(ratesRes.data?.gradeLevels) && ratesRes.data.gradeLevels.length > 0) {
            setGradeLevels(ratesRes.data.gradeLevels);
            setGradeLevel((prev) =>
              ratesRes.data.gradeLevels.includes(prev) ? prev : ratesRes.data.gradeLevels[0]
            );
          }
        })
        .catch((e) => console.error("Gagal load branches:", e))
        .finally(() => setLoading(false));
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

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
          branchId: selectedBranchId || undefined,
          date: attendanceDate,
          startTime,
          endTime,
          gradeLevel,
          teachingHours: diffHours,
          sessionTopic: `Bimbingan Belajar ${gradeLevel}`,
          status: "HADIR",
        }),
      });

      const json = await res.json();
      if (json.success) {
        onSuccess();
        onClose();
      } else {
        setError(json.error || "Gagal menyimpan presensi.");
      }
    } catch (err: any) {
      setError(err?.message || "Terjadi kesalahan saat menyimpan presensi.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl w-full max-w-lg shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="p-6 border-b border-slate-100 dark:border-slate-800/80 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className={`p-2.5 rounded-2xl ${themeColors.badgeBg} ${themeColors.text} border ${themeColors.badgeBorder}`}>
              <GraduationCap className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-lg text-slate-800 dark:text-slate-100">
                Catat Presensi Mengajar
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Masukkan rincian sesi mengajar Anda hari ini
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4 overflow-y-auto">
          {error && (
            <div className="p-3 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/40 text-rose-600 dark:text-rose-400 rounded-xl text-xs font-medium">
              {error}
            </div>
          )}

          {/* Cabang & Jenjang */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1.5 flex items-center gap-1.5">
                <Building2 className="w-3.5 h-3.5" />
                Lokasi Cabang
              </label>
              <select
                value={selectedBranchId}
                onChange={(e) => setSelectedBranchId(e.target.value)}
                className="w-full text-sm bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2.5 text-slate-800 dark:text-slate-100 focus:outline-hidden focus:ring-2 focus:ring-blue-500"
              >
                {branches.length === 0 ? (
                  <option value="">(Cabang Utama)</option>
                ) : (
                  branches.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.name}
                    </option>
                  ))
                )}
              </select>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1.5 flex items-center gap-1.5">
                <GraduationCap className="w-3.5 h-3.5" />
                Jenjang Pembelajaran
              </label>
              <select
                value={gradeLevel}
                onChange={(e) => setGradeLevel(e.target.value)}
                className="w-full text-sm bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2.5 text-slate-800 dark:text-slate-100 focus:outline-hidden focus:ring-2 focus:ring-blue-500 font-semibold"
              >
                {gradeLevels.map((lvl) => (
                  <option key={lvl} value={lvl}>
                    Jenjang {lvl}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Tanggal Sesi */}
          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1.5">
              Tanggal Sesi Mengajar
            </label>
            <input
              type="date"
              value={attendanceDate}
              onChange={(e) => setAttendanceDate(e.target.value)}
              className="w-full text-sm bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2.5 text-slate-800 dark:text-slate-100 focus:outline-hidden focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Jam Mulai & Jam Selesai */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1.5 flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5" />
                Jam Masuk
              </label>
              <input
                type="time"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                className="w-full text-sm bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2.5 text-slate-800 dark:text-slate-100 focus:outline-hidden focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1.5 flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5" />
                Jam Selesai
              </label>
              <input
                type="time"
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
                className="w-full text-sm bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2.5 text-slate-800 dark:text-slate-100 focus:outline-hidden focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          {/* Footer Actions */}
          <div className="pt-2 flex items-center justify-end gap-3 border-t border-slate-100 dark:border-slate-800">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="px-4 py-2.5 text-xs font-semibold rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={submitting || loading}
              className={`px-5 py-2.5 text-xs font-bold rounded-xl text-white ${themeColors.bg} ${themeColors.hover} shadow-md ${themeColors.shadow} transition-all flex items-center gap-2 disabled:opacity-50`}
            >
              {submitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Menyimpan...</span>
                </>
              ) : (
                <>
                  <Check className="w-4 h-4" />
                  <span>Simpan Presensi</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
