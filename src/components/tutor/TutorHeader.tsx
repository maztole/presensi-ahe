"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Bell,
  Calendar,
  Clock,
  Sun,
  Moon,
  CheckCheck,
  UserCheck,
  AlertTriangle,
  Info,
  Trash2,
  GraduationCap,
  User,
  Receipt,
} from "lucide-react";
import { useThemeCMS } from "@/context/ThemeContext";

interface TutorHeaderProps {
  mobileOpen?: boolean;
  setMobileOpen?: (open: boolean) => void;
  collapsed?: boolean;
  setCollapsed?: (collapsed: boolean | ((prev: boolean) => boolean)) => void;
  onOpenThemeModal?: () => void;
  onOpenManualAttendanceModal?: () => void;
  onOpenAddUserModal?: () => void;
}

interface NotificationItem {
  id: string;
  title: string;
  message: string;
  time?: string;
  createdAt?: string;
  isRead: boolean;
  type: "attendance" | "warning" | "info";
}

function formatTimeAgo(dateStr?: string): string {
  if (!dateStr) return "";
  const diff = Date.now() - new Date(dateStr).getTime();
  const minutes = Math.floor(diff / 60000);
  if (minutes < 1) return "Baru saja";
  if (minutes < 60) return `${minutes} menit lalu`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} jam lalu`;
  const days = Math.floor(hours / 24);
  return `${days} hari lalu`;
}

export function TutorHeader({
  onOpenThemeModal,
}: TutorHeaderProps) {
  const pathname = usePathname();
  const { themeColors, settings, toggleMode } = useThemeCMS();
  const [tutorUser, setTutorUser] = useState<any>(null);
  const [time, setTime] = useState<string>("");
  const [date, setDate] = useState<string>("");
  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const notifRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const loadUser = () => {
      try {
        const sess = localStorage.getItem("user_session");
        if (sess) {
          setTutorUser(JSON.parse(sess));
        }
      } catch {}
    };

    loadUser();
    window.addEventListener("user_session_updated", loadUser);
    window.addEventListener("storage", loadUser);
    return () => {
      window.removeEventListener("user_session_updated", loadUser);
      window.removeEventListener("storage", loadUser);
    };
  }, []);

  useEffect(() => {
    const updateDateTime = () => {
      const now = new Date();
      setTime(
        now.toLocaleTimeString("id-ID", {
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
        })
      );
      setDate(
        now.toLocaleDateString("id-ID", {
          weekday: "long",
          day: "numeric",
          month: "short",
          year: "numeric",
        })
      );
    };

    const fetchNotifications = async () => {
      try {
        const res = await fetch("/api/notifications");
        const json = await res.json();
        if (json.success && Array.isArray(json.data)) {
          setNotifications(json.data);
        }
      } catch {
        // Fallback to static items if offline
      }
    };

    updateDateTime();
    fetchNotifications();

    const interval = setInterval(updateDateTime, 1000);

    const handleClickOutside = (event: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(event.target as Node)) {
        setIsNotifOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      clearInterval(interval);
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  const markAllAsRead = async () => {
    setNotifications((prev) => prev.map((item) => ({ ...item, isRead: true })));
    try {
      await fetch("/api/notifications", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "markAllRead" }),
      });
    } catch {
      // offline
    }
  };

  const toggleReadStatus = async (id: string) => {
    setNotifications((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, isRead: !item.isRead } : item
      )
    );
    try {
      await fetch("/api/notifications", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });
    } catch {
      // offline
    }
  };

  const clearAllNotifications = async () => {
    setNotifications([]);
    try {
      await fetch("/api/notifications", { method: "DELETE" });
    } catch {
      // offline
    }
  };

  const getNotifIcon = (type: NotificationItem["type"]) => {
    switch (type) {
      case "attendance":
        return <UserCheck className="w-4 h-4 text-emerald-500 shrink-0" />;
      case "warning":
        return <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0" />;
      default:
        return <Info className="w-4 h-4 text-blue-500 shrink-0" />;
    }
  };

  const isDashboard = pathname === "/tutor/dashboard" || pathname === "/tutor";
  const tutorFirstName = tutorUser?.name ? tutorUser.name.trim().split(" ")[0] : "Tentor";
  const tutorInitial = (tutorUser?.name ? tutorUser.name.trim().charAt(0) : "T").toUpperCase();

  const renderLeftContent = () => {
    if (isDashboard) {
      return (
        <Link
          href="/tutor/pengaturan"
          className="flex items-center gap-2.5 sm:gap-3 min-w-0 group hover:opacity-90 transition-opacity"
          title="Buka Profil & Pengaturan"
        >
          {/* Avatar / Inisial Tentor */}
          <div
            className={`w-10 h-10 rounded-2xl bg-linear-to-tr ${themeColors.logoGradient} text-white font-bold text-sm flex items-center justify-center shrink-0 shadow-md ${themeColors.shadow} ring-2 ring-blue-100 dark:ring-blue-900/40`}
          >
            {tutorInitial}
          </div>
          <div className="flex flex-col min-w-0">
            <span className="font-bold text-sm sm:text-base text-slate-800 dark:text-slate-100 truncate leading-tight">
              Halo, {tutorFirstName} 👋
            </span>
            <span className="text-[11px] text-slate-500 dark:text-slate-400 font-medium leading-tight truncate">
              {settings.lesName || "Portal Tentor"}
            </span>
          </div>
        </Link>
      );
    }

    if (pathname === "/tutor/presensi") {
      return (
        <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
          <div className="w-10 h-10 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 font-bold flex items-center justify-center shrink-0 border border-emerald-200/60 dark:border-emerald-800/60 shadow-xs">
            <UserCheck className="w-5 h-5" />
          </div>
          <div className="flex flex-col min-w-0">
            <span className="font-bold text-sm sm:text-base text-slate-800 dark:text-slate-100 truncate leading-tight">
              Presensi Mengajar
            </span>
            <span className="text-[11px] text-slate-500 dark:text-slate-400 font-medium leading-tight truncate">
              Riwayat & input sesi belajar
            </span>
          </div>
        </div>
      );
    }

    if (pathname === "/tutor/honor") {
      return (
        <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
          <div className="w-10 h-10 rounded-2xl bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 font-bold flex items-center justify-center shrink-0 border border-amber-200/60 dark:border-amber-800/60 shadow-xs">
            <Receipt className="w-5 h-5" />
          </div>
          <div className="flex flex-col min-w-0">
            <span className="font-bold text-sm sm:text-base text-slate-800 dark:text-slate-100 truncate leading-tight">
              Rekap Honor
            </span>
            <span className="text-[11px] text-slate-500 dark:text-slate-400 font-medium leading-tight truncate">
              Estimasi honor & jam mengajar
            </span>
          </div>
        </div>
      );
    }

    if (pathname.startsWith("/tutor/pengaturan") || pathname === "/tutor/akun") {
      return (
        <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
          <div className="w-10 h-10 rounded-2xl bg-purple-50 dark:bg-purple-950/60 text-purple-600 dark:text-purple-400 font-bold flex items-center justify-center shrink-0 border border-purple-200/60 dark:border-purple-800/60 shadow-xs">
            <User className="w-5 h-5" />
          </div>
          <div className="flex flex-col min-w-0">
            <span className="font-bold text-sm sm:text-base text-slate-800 dark:text-slate-100 truncate leading-tight">
              Profil & Akun
            </span>
            <span className="text-[11px] text-slate-500 dark:text-slate-400 font-medium leading-tight truncate">
              Pengaturan akun tentor
            </span>
          </div>
        </div>
      );
    }

    return (
      <div className="flex items-center gap-2.5 min-w-0">
        <div
          className={`w-9 h-9 rounded-xl bg-linear-to-tr ${themeColors.logoGradient} flex items-center justify-center shrink-0 shadow-md ${themeColors.shadow}`}
        >
          <GraduationCap className="w-5 h-5 text-white" />
        </div>
        <div className="flex flex-col min-w-0">
          <span className="font-bold text-sm text-slate-800 dark:text-slate-100 truncate leading-tight">
            {settings.lesName}
          </span>
          <span className="text-[10px] text-slate-500 dark:text-slate-400 font-medium leading-tight truncate">
            Portal Tentor
          </span>
        </div>
      </div>
    );
  };

  return (
    <header className="sticky top-0 z-20 w-full bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 transition-colors shadow-xs">
      <div className="max-w-xl md:max-w-2xl mx-auto px-4 h-16 flex items-center justify-between gap-3">
        {/* Left: Dynamic App / Greeting Header */}
        {renderLeftContent()}

        {/* Right: Live Clock, Theme & Notifications */}
        <div className="flex items-center gap-2 sm:gap-2.5">
          {/* Live Clock & Date badge */}
          <div className="hidden sm:flex items-center gap-2 px-2.5 py-1.5 bg-slate-100 dark:bg-slate-800/60 rounded-xl text-xs font-medium text-slate-600 dark:text-slate-300 border border-slate-200/60 dark:border-slate-700/40">
            <div className="flex items-center gap-1.5 text-blue-600 dark:text-blue-400">
              <Calendar size={13} />
              <span className="truncate max-w-35">{date || "Memuat..."}</span>
            </div>
            <span className="text-slate-300 dark:text-slate-600">|</span>
            <div className="flex items-center gap-1.5 font-mono text-slate-700 dark:text-slate-200">
              <Clock size={13} />
              <span>{time || "--:--"}</span>
            </div>
          </div>

          {/* Dark / Light Mode Toggle */}
          <button
            onClick={toggleMode}
            className="p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            title={settings.mode === "dark" ? "Beralih ke Mode Terang" : "Beralih ke Mode Gelap"}
            aria-label="Toggle dark mode"
          >
            {settings.mode === "dark" ? (
              <Sun size={18} className="text-amber-400" />
            ) : (
              <Moon size={18} className="text-slate-600 dark:text-slate-300" />
            )}
          </button>

          {/* Notification Bell with Dropdown */}
          <div className="relative" ref={notifRef}>
            <button
              onClick={() => setIsNotifOpen((prev) => !prev)}
              className="relative p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              title="Notifikasi"
            >
              <Bell size={18} />
              {unreadCount > 0 && (
                <span className="absolute top-1 right-1 min-w-4 h-4 px-1 bg-rose-500 text-[10px] font-bold text-white rounded-full flex items-center justify-center animate-pulse shadow-xs">
                  {unreadCount}
                </span>
              )}
            </button>

            {/* Dropdown Menu */}
            {isNotifOpen && (
              <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden z-50 animate-in fade-in zoom-in-95 duration-150">
                {/* Header */}
                <div className="p-3.5 px-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50/70 dark:bg-slate-800/40">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                      Notifikasi
                    </span>
                    {unreadCount > 0 && (
                      <span className="px-2 py-0.5 text-[10px] font-bold rounded-full bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300">
                        {unreadCount} Baru
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-1">
                    {unreadCount > 0 && (
                      <button
                        onClick={markAllAsRead}
                        className="text-[11px] text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1 font-medium px-2 py-1 rounded-md hover:bg-blue-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                      >
                        <CheckCheck size={13} />
                        Tandai Dibaca
                      </button>
                    )}
                    {notifications.length > 0 && (
                      <button
                        onClick={clearAllNotifications}
                        className="p-1 text-slate-400 hover:text-rose-500 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                        title="Hapus Semua"
                      >
                        <Trash2 size={14} />
                      </button>
                    )}
                  </div>
                </div>

                {/* Notification List */}
                <div className="max-h-80 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800/60">
                  {notifications.length === 0 ? (
                    <div className="p-8 text-center text-slate-400 text-xs">
                      Tidak ada notifikasi saat ini
                    </div>
                  ) : (
                    notifications.map((item) => (
                      <div
                        key={item.id}
                        onClick={() => toggleReadStatus(item.id)}
                        className={`p-3.5 px-4 flex gap-3 hover:bg-slate-50 dark:hover:bg-slate-800/50 cursor-pointer transition-colors ${
                          !item.isRead
                            ? "bg-blue-50/40 dark:bg-blue-950/20"
                            : ""
                        }`}
                      >
                        <div className="mt-0.5 p-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 shrink-0">
                          {getNotifIcon(item.type)}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between gap-2">
                            <p className="text-xs font-semibold text-slate-800 dark:text-slate-200 truncate">
                              {item.title}
                            </p>
                            <span className="text-[10px] text-slate-400 shrink-0">
                              {item.time || formatTimeAgo(item.createdAt)}
                            </span>
                          </div>
                          <p className="text-[11px] text-slate-600 dark:text-slate-400 line-clamp-2 mt-0.5">
                            {item.message}
                          </p>
                        </div>
                        {!item.isRead && (
                          <div className="w-2 h-2 rounded-full bg-blue-600 shrink-0 mt-2" />
                        )}
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
