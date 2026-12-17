"use client";

import React, { useState, useEffect } from "react";
import { useThemeCMS } from "@/context/ThemeContext";
import {
  User,
  KeyRound,
  Mail,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Eye,
  EyeOff,
  Lock,
} from "lucide-react";

export default function AdminEmailSettingsPage() {
  const { themeColors } = useThemeCMS();

  const [adminId, setAdminId] = useState("");
  const [adminName, setAdminName] = useState("");
  const [adminEmail, setAdminEmail] = useState("");
  const [loadingProfile, setLoadingProfile] = useState(true);
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileMessage, setProfileMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  // Two-step password change state
  const [currentPassword, setCurrentPassword] = useState("");
  const [verifiedPassword, setVerifiedPassword] = useState("");
  const [isPasswordVerified, setIsPasswordVerified] = useState(false);
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [verifyingPassword, setVerifyingPassword] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);
  const [passwordMessage, setPasswordMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  useEffect(() => {
    const loadProfile = async () => {
      setLoadingProfile(true);
      let resolvedId = "";
      try {
        const sessRaw = localStorage.getItem("user_session");
        if (sessRaw) {
          const sess = JSON.parse(sessRaw);
          resolvedId = sess?.id || "";
          if (sess?.name) setAdminName(sess.name);
          if (sess?.email) setAdminEmail(sess.email);
        }
      } catch {
        // ignore storage errors
      }
      if (!resolvedId) {
        resolvedId = localStorage.getItem("epresensi_admin_id") || "";
      }
      setAdminId(resolvedId);

      if (resolvedId) {
        try {
          const res = await fetch(
            `/api/users?id=${encodeURIComponent(resolvedId)}`,
            { cache: "no-store" }
          );
          const json = await res.json();
          if (json.success && json.data) {
            setAdminName(json.data.name || "");
            setAdminEmail(json.data.email || "");
          }
        } catch (err) {
          console.error("Gagal memuat profil admin dari database:", err);
        }
      }
      setLoadingProfile(false);
    };

    loadProfile();
  }, []);

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileMessage(null);

    if (!adminId) {
      setProfileMessage({
        type: "error",
        text: "Sesi admin tidak ditemukan. Silakan login ulang!",
      });
      return;
    }

    setSavingProfile(true);
    try {
      const res = await fetch("/api/users", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: adminId,
          accountType: "ADMIN",
          name: adminName.trim(),
          email: adminEmail.trim(),
        }),
      });
      const json = await res.json();

      if (!res.ok || !json.success) {
        setProfileMessage({
          type: "error",
          text: json.error || "Gagal memperbarui profil & email.",
        });
        return;
      }

      localStorage.setItem(
        "epresensi_admin_profile",
        JSON.stringify({ name: adminName.trim(), email: adminEmail.trim() })
      );
      try {
        const sessRaw = localStorage.getItem("user_session");
        if (sessRaw) {
          const sess = JSON.parse(sessRaw);
          sess.name = adminName.trim();
          sess.email = adminEmail.trim();
          localStorage.setItem("user_session", JSON.stringify(sess));
          window.dispatchEvent(new Event("user_session_updated"));
        }
      } catch {
        // ignore
      }

      setProfileMessage({
        type: "success",
        text: "Profil & alamat email berhasil diperbarui!",
      });
      setTimeout(() => setProfileMessage(null), 4000);
    } catch {
      setProfileMessage({
        type: "error",
        text: "Terjadi kesalahan saat menyimpan ke server.",
      });
    } finally {
      setSavingProfile(false);
    }
  };

  const handleVerifyCurrentPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordMessage(null);

    if (!adminId) {
      setPasswordMessage({
        type: "error",
        text: "Sesi admin tidak ditemukan. Silakan login ulang!",
      });
      return;
    }

    if (!currentPassword) {
      setPasswordMessage({
        type: "error",
        text: "Masukkan kata sandi saat ini terlebih dahulu!",
      });
      return;
    }

    setVerifyingPassword(true);
    try {
      const res = await fetch("/api/users", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: adminId,
          currentPassword,
        }),
      });
      const json = await res.json();

      if (!res.ok || !json.success) {
        setPasswordMessage({
          type: "error",
          text: json.error || "Kata sandi saat ini tidak sesuai.",
        });
        return;
      }

      setVerifiedPassword(currentPassword);
      setIsPasswordVerified(true);
      setCurrentPassword("");
      setPasswordMessage(null);
    } catch {
      setPasswordMessage({
        type: "error",
        text: "Gagal memverifikasi kata sandi ke server.",
      });
    } finally {
      setVerifyingPassword(false);
    }
  };

  const handleCancelPasswordChange = () => {
    setIsPasswordVerified(false);
    setVerifiedPassword("");
    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");
    setPasswordMessage(null);
  };

  const handleSaveNewPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordMessage(null);

    if (newPassword.length < 6) {
      setPasswordMessage({
        type: "error",
        text: "Kata sandi baru minimal 6 karakter!",
      });
      return;
    }

    if (newPassword !== confirmPassword) {
      setPasswordMessage({
        type: "error",
        text: "Konfirmasi kata sandi baru tidak cocok!",
      });
      return;
    }

    setSavingPassword(true);
    try {
      const res = await fetch("/api/users", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: adminId,
          accountType: "ADMIN",
          currentPassword: verifiedPassword,
          password: newPassword,
        }),
      });
      const json = await res.json();

      if (!res.ok || !json.success) {
        setPasswordMessage({
          type: "error",
          text: json.error || "Gagal menyimpan kata sandi baru.",
        });
        return;
      }

      setIsPasswordVerified(false);
      setVerifiedPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setPasswordMessage({
        type: "success",
        text: "Kata sandi berhasil diperbarui!",
      });
      setTimeout(() => setPasswordMessage(null), 4000);
    } catch {
      setPasswordMessage({
        type: "error",
        text: "Terjadi kesalahan saat menyimpan kata sandi baru.",
      });
    } finally {
      setSavingPassword(false);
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
              <Mail size={18} />
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-800 dark:text-slate-100">
              Email &amp; Kata Sandi
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            Ubah identitas administrator, alamat email login, dan kata sandi akun yang terhubung ke database.
          </p>
        </div>
      </div>

      {/* Kartu 1: Profil & Email */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 space-y-5 shadow-xs">
        <div className="flex items-center gap-2.5 pb-3 border-b border-slate-100 dark:border-slate-800">
          <div className="w-8 h-8 rounded-xl bg-blue-100 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center font-bold">
            <User size={18} />
          </div>
          <div>
            <h2 className="font-bold text-base text-slate-800 dark:text-slate-100">
              Profil &amp; Email Login
            </h2>
            <p className="text-xs text-slate-500">
              Atur nama tampilan dan email akun administrator
            </p>
          </div>
        </div>

        {profileMessage && (
          <div
            className={`p-3.5 rounded-2xl text-xs font-semibold flex items-center gap-2 ${
              profileMessage.type === "success"
                ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border border-emerald-300 dark:border-emerald-800"
                : "bg-rose-500/15 text-rose-700 dark:text-rose-400 border border-rose-300 dark:border-rose-800"
            }`}
          >
            {profileMessage.type === "success" ? (
              <CheckCircle2 size={16} />
            ) : (
              <AlertCircle size={16} />
            )}
            <span>{profileMessage.text}</span>
          </div>
        )}

        {loadingProfile ? (
          <div className="p-6 text-center text-slate-400 flex items-center justify-center gap-2 text-xs">
            <Loader2 className="w-5 h-5 animate-spin" />
            <span>Memuat profil admin dari database...</span>
          </div>
        ) : (
          <form onSubmit={handleUpdateProfile} className="space-y-4 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                  Nama Administrator
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    value={adminName}
                    onChange={(e) => setAdminName(e.target.value)}
                    placeholder="Nama Administrator"
                    className="w-full pl-9 pr-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                  Alamat Email Login
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    required
                    value={adminEmail}
                    onChange={(e) => setAdminEmail(e.target.value)}
                    placeholder="email@domain.com"
                    className="w-full pl-9 pr-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>
            </div>

            <div className="flex justify-end pt-1">
              <button
                type="submit"
                disabled={savingProfile}
                className={`flex items-center gap-2 px-5 py-2.5 rounded-xl ${themeColors.bg} ${themeColors.hover} text-white font-bold text-xs shadow-md transition-all active:scale-95 cursor-pointer disabled:opacity-50`}
              >
                {savingProfile ? (
                  <Loader2 size={16} className="animate-spin" />
                ) : (
                  <ShieldCheck size={16} />
                )}
                <span>{savingProfile ? "Menyimpan..." : "Simpan Profil & Email"}</span>
              </button>
            </div>
          </form>
        )}
      </div>

      {/* Kartu 2: Ganti Kata Sandi (2 Langkah) */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 space-y-5 shadow-xs">
        <div className="flex items-center gap-2.5 pb-3 border-b border-slate-100 dark:border-slate-800">
          <div className="w-8 h-8 rounded-xl bg-amber-100 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 flex items-center justify-center font-bold">
            <KeyRound size={18} />
          </div>
          <div>
            <h2 className="font-bold text-base text-slate-800 dark:text-slate-100">
              Ganti Kata Sandi
            </h2>
            <p className="text-xs text-slate-500">
              {isPasswordVerified
                ? "Langkah 2: Masukkan kata sandi baru Anda"
                : "Langkah 1: Konfirmasi kata sandi saat ini terlebih dahulu"}
            </p>
          </div>
        </div>

        {passwordMessage && (
          <div
            className={`p-3.5 rounded-2xl text-xs font-semibold flex items-center gap-2 ${
              passwordMessage.type === "success"
                ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border border-emerald-300 dark:border-emerald-800"
                : "bg-rose-500/15 text-rose-700 dark:text-rose-400 border border-rose-300 dark:border-rose-800"
            }`}
          >
            {passwordMessage.type === "success" ? (
              <CheckCircle2 size={16} />
            ) : (
              <AlertCircle size={16} />
            )}
            <span>{passwordMessage.text}</span>
          </div>
        )}

        {!isPasswordVerified ? (
          <form onSubmit={handleVerifyCurrentPassword} className="space-y-4 text-xs">
            <div className="max-w-md">
              <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-1.5">
                Kata Sandi Saat Ini
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type={showCurrentPassword ? "text" : "password"}
                  required
                  autoComplete="new-password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  placeholder="Masukkan kata sandi lama Anda"
                  className="w-full pl-9 pr-10 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
                <button
                  type="button"
                  onClick={() => setShowCurrentPassword((prev) => !prev)}
                  aria-label="Toggle lihat kata sandi"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
                >
                  {showCurrentPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <div className="flex justify-end pt-1">
              <button
                type="submit"
                disabled={verifyingPassword || loadingProfile}
                className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs shadow-md transition-all active:scale-95 cursor-pointer disabled:opacity-50"
              >
                {verifyingPassword ? (
                  <Loader2 size={16} className="animate-spin" />
                ) : (
                  <KeyRound size={16} />
                )}
                <span>
                  {verifyingPassword ? "Memverifikasi..." : "Konfirmasi Sandi Lama"}
                </span>
              </button>
            </div>
          </form>
        ) : (
          <form onSubmit={handleSaveNewPassword} className="space-y-4 text-xs animate-in fade-in">
            <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 font-semibold flex items-center gap-2">
              <CheckCircle2 size={16} className="shrink-0" />
              <span>Kata sandi lama terverifikasi. Silakan masukkan kata sandi baru Anda.</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-1.5">
                  Kata Sandi Baru
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type={showNewPassword ? "text" : "password"}
                    required
                    autoFocus
                    autoComplete="new-password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Minimal 6 karakter"
                    className="w-full pl-9 pr-10 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <button
                    type="button"
                    onClick={() => setShowNewPassword((prev) => !prev)}
                    aria-label="Toggle lihat kata sandi baru"
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
                  >
                    {showNewPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              <div>
                <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-1.5">
                  Konfirmasi Kata Sandi Baru
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type={showConfirmPassword ? "text" : "password"}
                    required
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Ulangi kata sandi baru"
                    className="w-full pl-9 pr-10 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword((prev) => !prev)}
                    aria-label="Toggle lihat konfirmasi kata sandi"
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
                  >
                    {showConfirmPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={handleCancelPasswordChange}
                disabled={savingPassword}
                className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-semibold transition-colors cursor-pointer"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={savingPassword}
                className={`flex items-center gap-2 px-5 py-2.5 rounded-xl ${themeColors.bg} ${themeColors.hover} text-white font-bold text-xs shadow-md transition-all active:scale-95 cursor-pointer disabled:opacity-50`}
              >
                {savingPassword ? (
                  <Loader2 size={16} className="animate-spin" />
                ) : (
                  <ShieldCheck size={16} />
                )}
                <span>{savingPassword ? "Menyimpan..." : "Simpan Kata Sandi Baru"}</span>
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
