"use client";

import React, { useState, useEffect } from "react";
import { useThemeCMS } from "@/context/ThemeContext";
import {
  Coins,
  Plus,
  Trash2,
  Save,
  CheckCircle2,
  AlertCircle,
  Loader2,
  X,
} from "lucide-react";

export default function AdminHonorRatesPage() {
  const { themeColors } = useThemeCMS();

  const [gradeLevels, setGradeLevels] = useState<string[]>([]);
  const [honorRates, setHonorRates] = useState<{ [key: string]: number | string }>({});
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newGradeName, setNewGradeName] = useState("");
  const [newGradeRate, setNewGradeRate] = useState("");
  const [modalError, setModalError] = useState<string | null>(null);

  const [loadingRates, setLoadingRates] = useState(true);
  const [savingRates, setSavingRates] = useState(false);
  const [ratesNotice, setRatesNotice] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const showRatesNotice = (type: "success" | "error", text: string) => {
    setRatesNotice({ type, text });
    setTimeout(() => setRatesNotice(null), 4000);
  };

  useEffect(() => {
    const fetchRates = async () => {
      setLoadingRates(true);
      try {
        const res = await fetch("/api/financial-rates", { cache: "no-store" });
        const json = await res.json();
        if (json.success && json.data) {
          const loadedRates = json.data.honorRates || {};
          const loadedLevels = Array.isArray(json.data.gradeLevels)
            ? json.data.gradeLevels
            : Object.keys(loadedRates);
          setHonorRates(loadedRates);
          setGradeLevels(loadedLevels);
        } else {
          showRatesNotice("error", json.error || "Gagal memuat tarif honor dari database.");
        }
      } catch (err) {
        console.error("Gagal memuat data tarif:", err);
        showRatesNotice("error", "Gagal terhubung ke server.");
      } finally {
        setLoadingRates(false);
      }
    };
    fetchRates();
  }, []);

  const handleOpenAddModal = () => {
    setNewGradeName("");
    setNewGradeRate("");
    setModalError(null);
    setIsAddModalOpen(true);
  };

  const handleAddGradeLevel = async (e: React.FormEvent) => {
    e.preventDefault();
    setModalError(null);

    const cleanName = newGradeName.trim();
    if (!cleanName) {
      setModalError("Nama jenjang wajib diisi (contoh: TK, SD, SMP, SMA, UTBK).");
      return;
    }
    const duplicate = gradeLevels.find(
      (lvl) => lvl.toLowerCase() === cleanName.toLowerCase()
    );
    if (duplicate) {
      setModalError(`Jenjang "${duplicate}" sudah ada di daftar.`);
      return;
    }

    const rateValue = Math.max(0, Number(newGradeRate) || 0);
    const updatedRates: Record<string, number> = {};
    gradeLevels.forEach((lvl) => {
      updatedRates[lvl] = Math.max(0, Number(honorRates[lvl]) || 0);
    });
    updatedRates[cleanName] = rateValue;

    setSavingRates(true);
    try {
      const res = await fetch("/api/financial-rates", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ honorRates: updatedRates }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        setModalError(json.error || "Gagal menambahkan jenjang baru.");
        return;
      }
      const nextRates = json.data?.honorRates || updatedRates;
      const nextLevels = json.data?.gradeLevels || [...gradeLevels, cleanName];
      setHonorRates(nextRates);
      setGradeLevels(nextLevels);
      setNewGradeName("");
      setNewGradeRate("");
      setIsAddModalOpen(false);
      showRatesNotice("success", `Jenjang "${cleanName}" berhasil ditambahkan!`);
    } catch (err) {
      console.error("Gagal menambah jenjang:", err);
      setModalError("Gagal terhubung ke server.");
    } finally {
      setSavingRates(false);
    }
  };

  const handleDeleteGradeLevel = async (lvl: string) => {
    if (!confirm(`Yakin ingin menghapus jenjang "${lvl}" dari daftar tarif honor?`)) {
      return;
    }
    setSavingRates(true);
    try {
      const res = await fetch(
        `/api/financial-rates?gradeLevel=${encodeURIComponent(lvl)}`,
        { method: "DELETE" }
      );
      const json = await res.json();
      if (!res.ok || !json.success) {
        showRatesNotice("error", json.error || `Gagal menghapus jenjang "${lvl}".`);
        return;
      }
      const nextRates = json.data?.honorRates || {};
      const nextLevels =
        json.data?.gradeLevels || gradeLevels.filter((item) => item !== lvl);
      setHonorRates(nextRates);
      setGradeLevels(nextLevels);
      showRatesNotice("success", `Jenjang "${lvl}" berhasil dihapus.`);
    } catch (err) {
      console.error("Gagal menghapus jenjang:", err);
      showRatesNotice("error", "Gagal terhubung ke server.");
    } finally {
      setSavingRates(false);
    }
  };

  const handleSaveRates = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingRates(true);
    try {
      const formattedHonor: Record<string, number> = {};
      gradeLevels.forEach((lvl) => {
        formattedHonor[lvl] = Math.max(0, Number(honorRates[lvl]) || 0);
      });

      const res = await fetch("/api/financial-rates", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ honorRates: formattedHonor, syncDelete: true }),
      });
      const json = await res.json();
      if (json.success) {
        if (json.data?.honorRates) setHonorRates(json.data.honorRates);
        if (json.data?.gradeLevels) setGradeLevels(json.data.gradeLevels);
        showRatesNotice("success", "Tarif honor tentor berhasil disimpan!");
      } else {
        showRatesNotice("error", json.error || "Gagal menyimpan tarif.");
      }
    } catch (err) {
      console.error("Gagal menyimpan tarif:", err);
      showRatesNotice("error", "Gagal terhubung ke server untuk menyimpan tarif.");
    } finally {
      setSavingRates(false);
    }
  };

  return (
    <div className="space-y-6 w-full pb-10">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xs">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <div
              className={`w-8 h-8 rounded-xl ${themeColors.bg} text-white flex items-center justify-center shadow-md`}
            >
              <Coins size={18} />
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-800 dark:text-slate-100">
              Tarif Honor Tentor
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            Tambah, ubah nominal, atau hapus daftar jenjang pendidikan untuk perhitungan honor mengajar tentor.
          </p>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 space-y-5 shadow-xs">
        {ratesNotice && (
          <div
            className={`p-3.5 rounded-2xl text-xs font-semibold flex items-center gap-2 animate-in fade-in ${
              ratesNotice.type === "success"
                ? "bg-emerald-500 text-white shadow-lg"
                : "bg-rose-500/15 text-rose-700 dark:text-rose-400 border border-rose-300 dark:border-rose-800"
            }`}
          >
            {ratesNotice.type === "success" ? (
              <CheckCircle2 size={16} />
            ) : (
              <AlertCircle size={16} />
            )}
            <span>{ratesNotice.text}</span>
          </div>
        )}

        {loadingRates ? (
          <div className="p-8 text-center text-slate-400 flex items-center justify-center gap-2 text-xs">
            <Loader2 className="w-5 h-5 animate-spin" />
            <span>Memuat tarif honor dari database...</span>
          </div>
        ) : (
          <form onSubmit={handleSaveRates} className="space-y-5 text-xs">
            {/* Daftar Jenjang & Tarif */}
            <div className="p-4 sm:p-5 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-200 dark:border-slate-700/60 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-200 dark:border-slate-700">
                <div className="flex items-center gap-2">
                  <Coins className="w-4 h-4 text-purple-600 dark:text-purple-400" />
                  <h2 className="font-bold text-slate-800 dark:text-slate-100 text-sm">
                    Daftar Jenjang &amp; Tarif Honor (per Sesi)
                  </h2>
                  <span className="px-2 py-0.5 rounded-full bg-slate-200/70 dark:bg-slate-700/70 text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                    {gradeLevels.length} Jenjang
                  </span>
                </div>
                <button
                  type="button"
                  onClick={handleOpenAddModal}
                  className={`flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl ${themeColors.bg} ${themeColors.hover} text-white font-bold text-xs shadow-sm ${themeColors.shadow} transition-all active:scale-95 cursor-pointer shrink-0`}
                >
                  <Plus size={15} />
                  <span>Tambah Jenjang</span>
                </button>
              </div>

              {gradeLevels.length === 0 ? (
                <div className="py-6 text-center text-slate-400">
                  Belum ada daftar jenjang. Klik tombol &quot;Tambah Jenjang&quot; di kanan atas untuk menambahkan.
                </div>
              ) : (
                <div className="space-y-3">
                  {gradeLevels.map((lvl) => (
                    <div
                      key={`honor-${lvl}`}
                      className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-3 bg-white dark:bg-slate-900/70 p-3 rounded-xl border border-slate-200/80 dark:border-slate-700/70"
                    >
                      <label className="font-bold text-slate-700 dark:text-slate-200 sm:w-40 truncate">
                        Jenjang {lvl}
                      </label>
                      <div className="flex items-center gap-2 flex-1">
                        <div className="relative flex-1">
                          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 font-medium text-xs">
                            Rp
                          </span>
                          <input
                            type="number"
                            min={0}
                            step="any"
                            value={honorRates[lvl] !== undefined ? honorRates[lvl] : ""}
                            onChange={(e) =>
                              setHonorRates((prev) => ({
                                ...prev,
                                [lvl]: e.target.value === "" ? "" : Number(e.target.value),
                              }))
                            }
                            className="w-full pl-9 pr-3 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-800 dark:text-slate-100 font-semibold focus:outline-none focus:ring-2 focus:ring-purple-500"
                          />
                        </div>
                        <button
                          type="button"
                          onClick={() => handleDeleteGradeLevel(lvl)}
                          disabled={savingRates}
                          title={`Hapus jenjang ${lvl}`}
                          aria-label={`Hapus jenjang ${lvl}`}
                          className="p-2 rounded-xl text-rose-500 hover:text-rose-700 hover:bg-rose-50 dark:hover:bg-rose-950/50 border border-transparent hover:border-rose-200 dark:hover:border-rose-800 transition-colors cursor-pointer disabled:opacity-50"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {gradeLevels.length > 0 && (
              <div className="flex justify-end pt-1">
                <button
                  type="submit"
                  disabled={savingRates}
                  className="flex items-center gap-2 px-5 py-2.5 bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs rounded-xl shadow-md transition-all active:scale-95 cursor-pointer disabled:opacity-50"
                >
                  {savingRates ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Save size={16} />
                  )}
                  <span>Simpan Perubahan Tarif</span>
                </button>
              </div>
            )}
          </form>
        )}
      </div>

      {/* Modal Tambah Jenjang Baru */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 w-full max-w-md shadow-2xl relative space-y-5">
            <button
              type="button"
              onClick={() => setIsAddModalOpen(false)}
              aria-label="Tutup modal"
              className="absolute top-5 right-5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors cursor-pointer"
            >
              <X size={20} />
            </button>

            <div className="flex items-center gap-2.5">
              <div
                className={`w-9 h-9 rounded-xl ${themeColors.bg} text-white flex items-center justify-center shadow-sm`}
              >
                <Plus size={18} />
              </div>
              <div>
                <h3 className="font-bold text-base text-slate-800 dark:text-slate-100">
                  Tambah Jenjang Baru
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Tambahkan jenjang beserta tarif honor per sesi
                </p>
              </div>
            </div>

            {modalError && (
              <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-xs font-semibold text-rose-700 dark:text-rose-300 flex items-center gap-2">
                <AlertCircle size={15} className="shrink-0" />
                <span>{modalError}</span>
              </div>
            )}

            <form onSubmit={handleAddGradeLevel} className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  Nama Jenjang <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  autoFocus
                  value={newGradeName}
                  onChange={(e) => setNewGradeName(e.target.value)}
                  placeholder="Contoh: TK, SD, SMP, SMA, Calistung, UTBK"
                  className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-800 dark:text-slate-100 font-semibold focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  Tarif per Sesi (Rp) <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 font-semibold text-xs">
                    Rp
                  </span>
                  <input
                    type="number"
                    required
                    min={0}
                    step="any"
                    value={newGradeRate}
                    onChange={(e) => setNewGradeRate(e.target.value)}
                    placeholder="20000"
                    className="w-full pl-10 pr-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-800 dark:text-slate-100 font-semibold focus:outline-none focus:ring-2 focus:ring-purple-500"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  disabled={savingRates}
                  className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-semibold transition-colors cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={savingRates}
                  className={`flex items-center gap-1.5 px-5 py-2.5 rounded-xl ${themeColors.bg} ${themeColors.hover} text-white font-bold shadow-md transition-all active:scale-95 cursor-pointer disabled:opacity-50`}
                >
                  {savingRates ? (
                    <Loader2 size={15} className="animate-spin" />
                  ) : (
                    <Save size={15} />
                  )}
                  <span>{savingRates ? "Menyimpan..." : "Simpan Jenjang"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
