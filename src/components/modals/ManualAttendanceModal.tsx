"use client";

import React, { useState, useEffect } from "react";
import { X, Check, Clock, GraduationCap, Loader2 } from "lucide-react";
import { useThemeCMS } from "@/context/ThemeContext";

interface ManualAttendanceModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave?: (data: any) => void;
}

export function ManualAttendanceModal({
  isOpen,
  onClose,
  onSave,
}: ManualAttendanceModalProps) {
  const { themeColors } = useThemeCMS();
  const [tutors, setTutors] = useState<any[]>([]);
  const [branches, setBranches] = useState<any[]>([]);
  const [selectedTutorId, setSelectedTutorId] = useState("");
  const [selectedBranchId, setSelectedBranchId] = useState("");
  const [gradeLevels, setGradeLevels] = useState<string[]>(["SD", "SMP", "SMA"]);
  const [gradeLevel, setGradeLevel] = useState("SMA");
  const [startTime, setStartTime] = useState("16:00");
  const [endTime, setEndTime] = useState("17:30");
  const [status, setStatus] = useState<"HADIR" | "TIDAK_HADIR">("HADIR");
  const [sessionTopic, setSessionTopic] = useState("");
  const [notes, setNotes] = useState("");
  const [attendanceDate, setAttendanceDate] = useState(
    new Date().toISOString().split("T")[0]
  );
  const [isSuccess, setIsSuccess] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setLoading(true);
      Promise.all([
        fetch("/api/tutors").then((r) => r.json()),
        fetch("/api/branches").then((r) => r.json()),
        fetch("/api/financial-rates", { cache: "no-store" }).then((r) => r.json()).catch(() => null),
      ])
        .then(([tutData, brData, ratesData]) => {
          if (tutData.success && Array.isArray(tutData.data)) {
            setTutors(tutData.data);
            if (tutData.data.length > 0) setSelectedTutorId(tutData.data[0].id);
          }
          if (brData.success && Array.isArray(brData.data)) {
            setBranches(brData.data);
            if (brData.data.length > 0) setSelectedBranchId(brData.data[0].id);
          }
          if (ratesData?.success && Array.isArray(ratesData.data?.gradeLevels) && ratesData.data.gradeLevels.length > 0) {
            setGradeLevels(ratesData.data.gradeLevels);
            setGradeLevel((prev) =>
              ratesData.data.gradeLevels.includes(prev) ? prev : ratesData.data.gradeLevels[0]
            );
          }
        })
        .finally(() => setLoading(false));
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTutorId) {
      alert("Pilih tentor terlebih dahulu");
      return;
    }

    setSubmitting(true);
    try {
      const selectedTutor = tutors.find((t) => t.id === selectedTutorId);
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
          tutorId: selectedTutorId,
          tutorName: selectedTutor?.name,
          branchId: selectedBranchId,
          date: attendanceDate,
          startTime,
          endTime,
          gradeLevel,
          teachingHours: diffHours,
          sessionTopic: sessionTopic.trim() || "Sesi Pembelajaran",
          notes: notes.trim() || undefined,
          status,
        }),
      });

      const json = await res.json();
      if (json.success) {
        setIsSuccess(true);
        if (onSave) onSave(json.data);
        setTimeout(() => {
          setIsSuccess(false);
          onClose();
        }, 1200);
      } else {
        alert(json.error || "Gagal menyimpan presensi tentor");
      }
    } catch (err) {
      console.error(err);
      alert("Terjadi kesalahan koneksi");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 w-full max-w-lg shadow-2xl relative">
        <button
          onClick={onClose}
          className="absolute top-5 right-5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
        >
          <X size={20} />
        </button>

        <div className="flex items-center gap-2 mb-4">
          <div className={`w-8 h-8 rounded-xl ${themeColors.bg} text-white flex items-center justify-center`}>
            <GraduationCap size={18} />
          </div>
          <div>
            <h3 className="font-bold text-base text-slate-800 dark:text-slate-100">
              Input Presensi Tentor
            </h3>
            <p className="text-xs text-slate-500">
              Catat kehadiran dan durasi mengajar pengajar
            </p>
          </div>
        </div>

        {isSuccess ? (
          <div className="py-12 flex flex-col items-center justify-center text-center space-y-3">
            <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center">
              <Check size={24} />
            </div>
            <p className="font-bold text-slate-800 dark:text-slate-100 text-sm">
              Presensi tentor berhasil disimpan!
            </p>
          </div>
        ) : loading ? (
          <div className="py-12 flex items-center justify-center text-slate-400 gap-2">
            <Loader2 className="w-5 h-5 animate-spin" />
            <span className="text-xs">Memuat data tentor & cabang...</span>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Pilih Tentor
              </label>
              <select
                value={selectedTutorId}
                onChange={(e) => setSelectedTutorId(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-800 dark:text-slate-200 focus:outline-hidden focus:ring-2 focus:ring-blue-500"
                required
              >
                {tutors.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name} ({t.specialization || "Semua Mapel"})
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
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
                      {b.name}
                    </option>
                  ))}
                </select>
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

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Tanggal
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
                  Mulai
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
                  Selesai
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

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Topik / Materi Pembelajaran
                </label>
                <input
                  type="text"
                  placeholder="Contoh: Fisika Dinamika Gerak"
                  value={sessionTopic}
                  onChange={(e) => setSessionTopic(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-800 dark:text-slate-200 focus:outline-hidden focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Status Kehadiran
                </label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as any)}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-800 dark:text-slate-200 focus:outline-hidden focus:ring-2 focus:ring-blue-500 font-semibold"
                >
                  <option value="HADIR">Hadir</option>
                  <option value="TIDAK_HADIR">Tidak Hadir</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Catatan (Opsional)
              </label>
              <textarea
                rows={2}
                placeholder="Catatan tambahan atau alasan izin..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-800 dark:text-slate-200 focus:outline-hidden focus:ring-2 focus:ring-blue-500 resize-none"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={onClose}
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
                  <Check size={14} />
                )}
                <span>Simpan Presensi Tentor</span>
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
