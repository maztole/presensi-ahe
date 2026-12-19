"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Plus_Jakarta_Sans } from "next/font/google";
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  AlertCircle,
  CheckCircle2,
  Info,
} from "lucide-react";

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [showForgotInfo, setShowForgotInfo] = useState(false);

  useEffect(() => {
    let active = true;
    try {
      const remembered = localStorage.getItem("epresensi_remember_email");
      if (remembered) {
        queueMicrotask(() => {
          if (active) setEmail(remembered);
        });
      }
    } catch {
      // ignore storage errors
    }
    return () => {
      active = false;
    };
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setShowForgotInfo(false);
    setLoading(true);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();

      if (!data.success) {
        setError(
          res.status === 401
            ? "Email atau password salah."
            : data.error || "Gagal masuk. Periksa email & password Anda."
        );
        setLoading(false);
        return;
      }

      if (rememberMe) {
        localStorage.setItem("epresensi_remember_email", email.trim());
      } else {
        localStorage.removeItem("epresensi_remember_email");
      }

      // Save session info
      localStorage.setItem("user_session", JSON.stringify(data.data));
      // Simpan ID admin untuk fitur ganti password di Pengaturan
      if (data.data?.id) {
        localStorage.setItem("epresensi_admin_id", data.data.id);
      }
      setSuccess(true);

      setTimeout(() => {
        if (data.data?.role === "TENTOR") {
          router.push("/tutor/dashboard");
        } else {
          router.push("/admin/dashboard");
        }
      }, 1000);
    } catch {
      setError("Gagal terhubung ke server.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className={`${plusJakartaSans.className} min-h-dvh w-full bg-gradient-to-b from-[#f4f8ff] via-[#f8fbff] to-[#eef5ff] md:bg-none md:bg-[#f1f5fb] flex flex-col md:grid md:grid-cols-12 relative overflow-x-hidden text-slate-800`}
    >
      {/* Mobile Background Waves & Decorative Dots */}
      <div className="md:hidden fixed inset-0 pointer-events-none overflow-hidden">
        {/* Top-Left Layered Wave */}
        <svg
          viewBox="0 0 260 150"
          fill="none"
          className="absolute -top-2 -left-2 w-56 h-32"
          aria-hidden="true"
        >
          <path
            d="M0 0H235C185 32 135 48 88 76C48 100 22 124 0 146V0Z"
            fill="#8ec5fc"
            fillOpacity="0.45"
          />
          <path
            d="M0 0H185C142 28 96 42 58 72C28 96 14 114 0 132V0Z"
            fill="#0b5ed7"
          />
        </svg>

        {/* Bottom-Right Layered Wave */}
        <svg
          viewBox="0 0 260 150"
          fill="none"
          className="absolute -bottom-2 -right-2 w-60 h-32"
          aria-hidden="true"
        >
          <path
            d="M260 150H25C75 118 125 102 172 74C212 50 238 26 260 4V150Z"
            fill="#8ec5fc"
            fillOpacity="0.45"
          />
          <path
            d="M260 150H75C118 122 164 108 202 78C232 54 246 36 260 18V150Z"
            fill="#0b5ed7"
          />
        </svg>

        {/* Soft Ambient Circles */}
        <div className="absolute top-36 -left-8 w-24 h-24 rounded-full bg-blue-100/70" />
        <div className="absolute top-28 -right-10 w-28 h-28 rounded-full bg-blue-100/60" />

        {/* Top-Right Dot Grid */}
        <div className="absolute top-14 right-5 grid grid-cols-4 gap-2 opacity-35">
          {Array.from({ length: 16 }).map((_, idx) => (
            <span
              key={`tr-${idx}`}
              className="w-1.5 h-1.5 rounded-full bg-blue-400"
            />
          ))}
        </div>

        {/* Bottom-Left Dot Grid */}
        <div className="absolute bottom-8 left-5 grid grid-cols-4 gap-2 opacity-30">
          {Array.from({ length: 16 }).map((_, idx) => (
            <span
              key={`bl-${idx}`}
              className="w-1.5 h-1.5 rounded-full bg-blue-400"
            />
          ))}
        </div>
      </div>

      {/* Mobile Top Illustration & Brand Header */}
      <div className="md:hidden relative z-10 pt-10 pb-5 px-6 text-center flex flex-col items-center">
        {/* Document & Pen Vector Illustration */}
        <div className="w-28 h-28 flex items-center justify-center mb-2">
          <svg viewBox="0 0 140 140" fill="none" className="w-full h-full">
            {/* Soft Blue Circle Backdrop */}
            <circle cx="68" cy="74" r="44" fill="#dbeafe" fillOpacity="0.85" />
            {/* Yellow Accent Dashes */}
            <path
              d="M22 30L33 42"
              stroke="#f59e0b"
              strokeWidth="6"
              strokeLinecap="round"
            />
            <path
              d="M36 20L42 34"
              stroke="#fbbf24"
              strokeWidth="6"
              strokeLinecap="round"
            />
            {/* Document Sheet */}
            <g transform="rotate(-8 66 72)">
              <rect
                x="38"
                y="28"
                width="56"
                height="78"
                rx="8"
                fill="#ffffff"
                stroke="#0b4ea2"
                strokeWidth="3.5"
              />
              <path
                d="M78 28V42C78 44.2 79.8 46 82 46H94"
                fill="#e0ecff"
                stroke="#0b4ea2"
                strokeWidth="3"
                strokeLinejoin="round"
              />
              <line
                x1="48"
                y1="48"
                x2="68"
                y2="48"
                stroke="#93c5fd"
                strokeWidth="4.5"
                strokeLinecap="round"
              />
              <line
                x1="48"
                y1="60"
                x2="82"
                y2="60"
                stroke="#bfdbfe"
                strokeWidth="4.5"
                strokeLinecap="round"
              />
              <line
                x1="48"
                y1="72"
                x2="82"
                y2="72"
                stroke="#bfdbfe"
                strokeWidth="4.5"
                strokeLinecap="round"
              />
              <line
                x1="48"
                y1="84"
                x2="72"
                y2="84"
                stroke="#bfdbfe"
                strokeWidth="4.5"
                strokeLinecap="round"
              />
              {/* Signature Wave */}
              <path
                d="M48 96C53 91 56 99 61 95C65 92 68 97 74 95"
                stroke="#0b4ea2"
                strokeWidth="2.8"
                strokeLinecap="round"
              />
            </g>
            {/* Blue Pen */}
            <g transform="rotate(28 104 64)">
              <rect
                x="96"
                y="30"
                width="14"
                height="58"
                rx="4"
                fill="#1d74e2"
                stroke="#0b3b8c"
                strokeWidth="3"
              />
              <path
                d="M96 38H110"
                stroke="#93c5fd"
                strokeWidth="3"
              />
              <path
                d="M96 88L103 102L110 88H96Z"
                fill="#ffffff"
                stroke="#0b3b8c"
                strokeWidth="3"
                strokeLinejoin="round"
              />
              <circle cx="103" cy="100" r="1.8" fill="#0b3b8c" />
            </g>
          </svg>
        </div>

        <h2 className="text-[26px] font-extrabold tracking-tight text-[#0b2559] leading-tight">
          Presensi AHE
        </h2>
        <p className="text-xs font-medium text-slate-600 mt-1">
          Sistem Informasi Presensi Admin dan Tentor
        </p>
      </div>

      {/* Left Decorative Welcome Panel (Desktop Fullscreen) */}
      <div className="hidden md:flex md:col-span-6 relative items-center justify-center px-10 lg:px-16 py-12 text-white select-none">
        {/* Primary Full-Height Curved Blue Circle */}
        <div className="absolute top-1/2 -translate-y-1/2 right-[4%] w-[138vh] h-[138vh] rounded-full bg-gradient-to-br from-[#227ae0] via-[#1565c0] to-[#0b3e8c] shadow-[inset_-14px_-14px_40px_rgba(6,31,79,0.35)] pointer-events-none" />

        {/* Bottom-Left 3D Shaded Sphere */}
        <div className="absolute -left-20 -bottom-24 w-72 h-72 lg:w-88 lg:h-88 rounded-full bg-gradient-to-tr from-[#093275] via-[#1976d2] to-[#64b5f6] shadow-[14px_-10px_32px_rgba(7,37,92,0.35)] z-[2] pointer-events-none" />

        {/* Bottom-Center 3D Shaded Sphere */}
        <div className="absolute right-[-6%] -bottom-14 w-52 h-52 lg:w-64 lg:h-64 rounded-full bg-gradient-to-br from-[#4da3f5] via-[#1565c0] to-[#09347a] shadow-[0_18px_36px_rgba(8,41,97,0.42)] z-[3] pointer-events-none" />

        {/* Welcome Copy */}
        <div className="relative z-10 w-full max-w-md pr-6 space-y-4">
          <div className="space-y-2">
            <h2 className="text-5xl lg:text-6xl font-extrabold tracking-wide uppercase leading-none">
              WELCOME
            </h2>
            <p className="text-xl lg:text-2xl font-bold tracking-wider uppercase text-blue-100">
              SIPENA - AHE
            </p>
          </div>

          <p className="text-sm lg:text-base leading-relaxed text-blue-100/90 max-w-md">
            Sistem Informasi Presensi &amp; Manajemen Tentor AHE untuk pencatatan kehadiran dan rekap honor secara akurat.
          </p>
        </div>
      </div>

      {/* Right Form Panel (Mobile Card & Desktop Fullscreen) */}
      <div className="flex-1 md:col-span-6 relative md:bg-[#f1f5fb] px-5 sm:px-10 lg:px-14 pb-10 pt-1 md:py-10 z-10 flex flex-col justify-start md:justify-center">
        {/* Bottom-Right Corner Accent Sphere (Desktop) */}
        <div className="hidden md:block absolute -right-16 -bottom-16 w-48 h-48 lg:w-56 lg:h-56 rounded-full bg-gradient-to-br from-[#4da3f5] via-[#1565c0] to-[#0a3880] shadow-[0_12px_28px_rgba(8,41,97,0.3)] pointer-events-none" />

        <div className="relative z-10 w-full max-w-md mx-auto bg-white rounded-[28px] md:rounded-3xl border border-slate-200/80 md:border-slate-200/90 shadow-[0_16px_44px_rgba(15,60,130,0.08)] md:shadow-[0_20px_50px_rgba(13,59,117,0.10)] p-6 sm:p-9 space-y-5 sm:space-y-6">
          <div className="text-left md:text-center">
            <h1 className="text-2xl sm:text-4xl lg:text-[42px] font-extrabold tracking-tight text-[#0b2559] md:text-slate-900">
              Sign In
            </h1>
            <p className="text-xs sm:text-base text-slate-500 mt-1.5 sm:mt-2">
              Masuk menggunakan Email anda
            </p>
          </div>

          {/* Alerts */}
          {error && (
            <div className="p-3.5 bg-rose-50 border border-rose-200 rounded-xl text-xs sm:text-sm text-rose-700 flex items-start gap-2.5 animate-in fade-in">
              <AlertCircle size={18} className="shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {success && (
            <div className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-xl text-xs sm:text-sm text-emerald-700 flex items-center gap-2.5 animate-in fade-in">
              <CheckCircle2 size={18} className="shrink-0" />
              <span>Login berhasil! Mengalihkan ke dashboard...</span>
            </div>
          )}

          {showForgotInfo && (
            <div className="p-3.5 bg-blue-50 border border-blue-200 rounded-xl text-xs sm:text-sm text-blue-800 flex items-start gap-2.5 animate-in fade-in">
              <Info size={18} className="shrink-0 mt-0.5 text-blue-600" />
              <span>
                Silakan hubungi Administrator untuk mereset kata sandi akun Anda.
              </span>
            </div>
          )}

          {/* Login Form */}
          <form onSubmit={handleLogin} className="space-y-3.5 sm:space-y-4">
            {/* Email */}
            <div className="relative">
              <Mail className="w-5 h-5 text-slate-500 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email"
                aria-label="Email"
                className="w-full pl-12 pr-4 py-3.5 sm:py-4 bg-slate-50 border border-slate-200 hover:border-slate-300 rounded-xl text-sm sm:text-base text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0b5ed7] md:focus:ring-[#0d3b75] focus:border-[#0b5ed7] md:focus:border-[#0d3b75] focus:bg-white transition-all"
              />
            </div>

            {/* Password */}
            <div className="relative">
              <Lock className="w-5 h-5 text-slate-500 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type={showPassword ? "text" : "password"}
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Password"
                aria-label="Password"
                className="w-full pl-12 pr-12 py-3.5 sm:py-4 bg-slate-50 border border-slate-200 hover:border-slate-300 rounded-xl text-sm sm:text-base text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0b5ed7] md:focus:ring-[#0d3b75] focus:border-[#0b5ed7] md:focus:border-[#0d3b75] focus:bg-white transition-all"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? "Sembunyikan password" : "Tampilkan password"}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 hover:text-[#0d3b75] transition-colors cursor-pointer"
              >
                {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
              </button>
            </div>

            {/* Remember me & Forgot Password */}
            <div className="flex items-center justify-between pt-0.5 text-xs sm:text-sm">
              <label className="flex items-center gap-2 text-slate-600 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="w-4 h-4 rounded border-slate-300 bg-slate-100 text-[#0b5ed7] md:text-[#0d3b75] focus:ring-0 cursor-pointer"
                />
                <span>Remember me</span>
              </label>

              <button
                type="button"
                onClick={() => setShowForgotInfo((prev) => !prev)}
                className="font-semibold text-[#0b5ed7] md:text-[#1565c0] hover:text-[#0d3b75] hover:underline transition-colors cursor-pointer"
              >
                Forgot Password?
              </button>
            </div>

            <button
              type="submit"
              disabled={loading || success}
              className="w-full py-3.5 sm:py-4 mt-1 bg-gradient-to-r from-[#0d62c9] to-[#0a4da3] md:bg-none md:bg-[#0d3b75] hover:from-[#0b55b0] hover:to-[#083f87] md:hover:bg-[#092c59] text-white rounded-xl font-bold text-sm sm:text-base shadow-lg shadow-blue-700/25 md:shadow-blue-950/25 flex items-center justify-center gap-2 transition-all active:scale-[0.99] cursor-pointer disabled:opacity-50"
            >
              <span>{loading ? "Memproses..." : "Masuk"}</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
