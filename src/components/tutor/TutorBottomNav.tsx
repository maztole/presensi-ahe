"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useThemeCMS } from "@/context/ThemeContext";
import {
  LayoutDashboard,
  UserCheck,
  Receipt,
  User,
} from "lucide-react";

export function TutorBottomNav() {
  const pathname = usePathname();
  const { themeColors } = useThemeCMS();

  const navItems = [
    {
      name: "Dashboard",
      href: "/tutor/dashboard",
      icon: LayoutDashboard,
    },
    {
      name: "Presensi",
      href: "/tutor/presensi",
      icon: UserCheck,
    },
    {
      name: "Honor",
      href: "/tutor/honor",
      icon: Receipt,
    },
    {
      name: "Akun",
      href: "/tutor/pengaturan",
      icon: User,
    },
  ];

  return (
    <nav className="fixed bottom-0 inset-x-0 z-40 pointer-events-none pb-safe">
      <div className="max-w-xl mx-auto pointer-events-auto bg-white/95 dark:bg-slate-900/95 backdrop-blur-lg border-t sm:border-x border-slate-200/90 dark:border-slate-800 shadow-[0_-4px_20px_rgba(0,0,0,0.06)] dark:shadow-[0_-4px_20px_rgba(0,0,0,0.4)] px-4 h-16 flex items-center justify-around">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive =
            pathname === item.href ||
            (item.href === "/tutor/dashboard" && pathname === "/tutor") ||
            (item.href === "/tutor/pengaturan" &&
              (pathname.startsWith("/tutor/pengaturan") ||
                pathname === "/tutor/akun"));

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center justify-center flex-1 py-1 px-2 rounded-2xl transition-all duration-200 select-none group relative ${
                isActive
                  ? `${themeColors.text} font-bold`
                  : "text-slate-400 dark:text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 font-medium"
              }`}
            >
              {/* Icon Container with subtle active pill */}
              <div
                className={`p-1.5 rounded-xl transition-all duration-200 relative ${
                  isActive
                    ? `${themeColors.badgeBg} ${themeColors.text} scale-105`
                    : "group-hover:scale-105"
                }`}
              >
                <Icon className="w-5 h-5 stroke-[2.2]" />
                {isActive && (
                  <span
                    className={`absolute -bottom-0.5 left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full ${themeColors.bg}`}
                  />
                )}
              </div>

              {/* Label */}
              <span
                className={`text-[11px] mt-0.5 tracking-tight truncate max-w-full ${
                  isActive ? "font-bold" : "font-medium"
                }`}
              >
                {item.name}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
