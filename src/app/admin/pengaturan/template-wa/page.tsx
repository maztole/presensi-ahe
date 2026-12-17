"use client";

import React, { useState, useEffect } from "react";
import { useThemeCMS } from "@/context/ThemeContext";
import {
  MessageSquare,
  Sparkles,
  Save,
  CheckCircle2,
  AlertCircle,
  Loader2,
} from "lucide-react";

export default function AdminWaTemplateSettingsPage() {
  const { themeColors } = useThemeCMS();

  const [waTemplate, setWaTemplate] = useState("");
  const [lesName, setLesName] = useState("Presensi AHE");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [copiedVar, setCopiedVar] = useState<string | null>(null);
  const [notice, setNotice] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  useEffect(() => {
    const fetchSettings = async () => {
      setLoading(true);
      try {
        const res = await fetch("/api/settings", { cache: "no-store" });
        const json = await res.json();
        if (json.success && json.data) {
          setWaTemplate(json.data.waTemplate || "");
          if (json.data.lesName) setLesName(json.data.lesName);
        } else {
          setNotice({
            type: "error",
            text: json.error || "Gagal memuat template chat WA dari database.",
          });
        }
      } catch {
        setNotice({
          type: "error",
          text: "Gagal terhubung ke server untuk memuat template.",
        });
      } finally {
        setLoading(false);
      }
    };
    fetchSettings();
  }, []);

  const handleSaveWaTemplate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setNotice(null);
    try {
      const res = await fetch("/api/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ waTemplate }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        setNotice({
          type: "error",
          text: json.error || "Gagal menyimpan template WhatsApp.",
        });
        return;
      }
      localStorage.setItem("epresensi_wa_template", waTemplate);
      setNotice({
        type: "success",
        text: "Template WhatsApp berhasil disimpan ke database!",
      });
      setTimeout(() => setNotice(null), 3500);
    } catch {
      setNotice({
        type: "error",
        text: "Terjadi kesalahan koneksi saat menyimpan template.",
      });
    } finally {
      setSaving(false);
    }
  };

  const insertVariable = (variable: string) => {
    setWaTemplate((prev) => (prev ? `${prev} ${variable}` : variable));
    setCopiedVar(variable);
    setTimeout(() => setCopiedVar(null), 2000);
  };

  const previewText = waTemplate
    .replaceAll("{nama_tentor}", "Bapak/Ibu Tentor")
    .replaceAll("{cabang}", "Cabang Patemon")
    .replaceAll("{jenjang}", "SD")
    .replaceAll("{tanggal}", "17/12/2026")
    .replaceAll("{jam}", "16:00 WIB")
    .replaceAll("{status}", "HADIR")
    .replaceAll("{nama_bimbel}", lesName);

  return (
    <div className="space-y-6 w-full pb-10">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xs">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <div
              className={`w-8 h-8 rounded-xl ${themeColors.bg} text-white flex items-center justify-center shadow-md`}
            >
              <MessageSquare size={18} />
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-800 dark:text-slate-100">
              Template Chat WA
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            Atur format pesan WhatsApp presensi tentor yang tersimpan langsung di database.
          </p>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 space-y-5 shadow-xs">
        {notice && (
          <div
            className={`p-3.5 rounded-2xl text-xs font-semibold flex items-center gap-2 animate-in fade-in ${
              notice.type === "success"
                ? "bg-emerald-500 text-white shadow-lg"
                : "bg-rose-500/15 text-rose-700 dark:text-rose-400 border border-rose-300 dark:border-rose-800"
            }`}
          >
            {notice.type === "success" ? (
              <CheckCircle2 size={16} />
            ) : (
              <AlertCircle size={16} />
            )}
            <span>{notice.text}</span>
          </div>
        )}

        {loading ? (
          <div className="p-8 text-center text-slate-400 flex items-center justify-center gap-2 text-xs">
            <Loader2 className="w-5 h-5 animate-spin" />
            <span>Memuat template WhatsApp dari database...</span>
          </div>
        ) : (
          <form onSubmit={handleSaveWaTemplate} className="space-y-4">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Editor Input */}
              <div className="lg:col-span-7 space-y-3 text-xs">
                <label className="font-semibold text-slate-700 dark:text-slate-300 block">
                  Format Teks Pesan Notifikasi Presensi
                </label>

                <textarea
                  rows={6}
                  required
                  value={waTemplate}
                  onChange={(e) => setWaTemplate(e.target.value)}
                  className="w-full px-3.5 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500 font-mono text-xs leading-relaxed"
                />

                <div>
                  <span className="text-slate-500 block mb-1.5 font-semibold text-[11px]">
                    Variabel dinamis (klik untuk menyisipkan ke dalam teks):
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {[
                      { code: "{nama_tentor}" },
                      { code: "{cabang}" },
                      { code: "{jenjang}" },
                      { code: "{tanggal}" },
                      { code: "{jam}" },
                      { code: "{status}" },
                      { code: "{nama_bimbel}" },
                    ].map((item) => (
                      <button
                        key={item.code}
                        type="button"
                        onClick={() => insertVariable(item.code)}
                        className="px-2.5 py-1.5 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/80 text-emerald-700 dark:text-emerald-400 rounded-lg text-[11px] font-mono hover:bg-emerald-100 dark:hover:bg-emerald-900/50 transition-colors flex items-center gap-1 cursor-pointer"
                      >
                        <span>{item.code}</span>
                        <Sparkles size={11} />
                      </button>
                    ))}
                  </div>
                  {copiedVar && (
                    <p className="text-[11px] text-emerald-600 font-medium mt-1">
                      ✓ Variabel <code className="font-mono">{copiedVar}</code> berhasil disisipkan!
                    </p>
                  )}
                </div>
              </div>

              {/* Live WhatsApp Chat Bubble Preview */}
              <div className="lg:col-span-5 bg-slate-100 dark:bg-slate-950 p-4 rounded-3xl border border-slate-200 dark:border-slate-800 flex flex-col justify-between">
                <div className="space-y-3">
                  <div className="flex items-center gap-2 border-b border-slate-200 dark:border-slate-800 pb-2.5">
                    <div className="w-7 h-7 rounded-full bg-emerald-600 text-white flex items-center justify-center font-bold text-xs">
                      WA
                    </div>
                    <div>
                      <h2 className="font-bold text-xs text-slate-800 dark:text-slate-100">
                        Pratinjau Pesan WA
                      </h2>
                      <p className="text-[10px] text-slate-400">
                        Simulasi pesan WhatsApp presensi
                      </p>
                    </div>
                  </div>

                  <div className="bg-emerald-50 dark:bg-emerald-950/70 border border-emerald-200/80 dark:border-emerald-900/60 p-3.5 rounded-2xl rounded-tl-none shadow-xs text-xs space-y-1 text-slate-800 dark:text-slate-100 leading-relaxed font-sans">
                    <p className="whitespace-pre-line">{previewText}</p>
                    <div className="text-[10px] text-emerald-600 dark:text-emerald-400 font-mono text-right flex items-center justify-end gap-1 pt-1">
                      <span>16:05</span>
                      <span>✓✓</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="submit"
                disabled={saving}
                className="flex items-center gap-2 px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-md transition-all active:scale-95 cursor-pointer disabled:opacity-50"
              >
                {saving ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Save size={16} />
                )}
                <span>{saving ? "Menyimpan..." : "Simpan Template WA"}</span>
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
