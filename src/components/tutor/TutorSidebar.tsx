"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useThemeCMS } from "@/context/ThemeContext";
import {
  LayoutDashboard,
  CalendarDays,
  UserCheck,
  Receipt,
  X,
  GraduationCap,
  User,
} from "lucide-react";

interface TutorSidebarProps {
  mobileOpen: boolean;
  setMobileOpen: (open: boolean) => void;
  collapsed?: boolean;
  setCollapsed?: (collapsed: boolean) => void;
}

export function TutorSidebar({
  mobileOpen,
  setMobileOpen,
  collapsed: externalCollapsed,
}: TutorSidebarProps) {
  const pathname = usePathname();
  const { settings, themeColors } = useThemeCMS();
  const collapsed = externalCollapsed ?? false;

  const navItems = [
    {
      name: "Dashboard",
      href: "/tutor/dashboard",
      icon: LayoutDashboard,
    },
    {
      name: "Presensi Mengajar",
      href: "/tutor/presensi",
      icon: UserCheck,
    },
    {
      name: "Honor & Bulanan",
      href: "/tutor/honor",
      icon: Receipt,
    },
    {
      name: "Akun",
      href: "/tutor/pengaturan",
      icon: User,
    },
  ];

  const sidebarContent = (
    <div className="flex flex-col h-full bg-slate-900 text-slate-100 border-r border-slate-800 transition-all duration-300">
      {/* Brand Header */}
      <div className={`h-16 flex items-center ${collapsed && !mobileOpen ? "justify-center" : "justify-between"} px-4 border-b border-slate-800 transition-all duration-300`}>
        <div className="flex items-center gap-3 overflow-hidden">
          <div className={`w-10 h-10 rounded-xl bg-linear-to-tr ${themeColors.logoGradient} flex items-center justify-center shrink-0 shadow-lg ${themeColors.shadow}`}>
            <GraduationCap className="w-5 h-5 text-white" />
          </div>
          {(!collapsed || mobileOpen) && (
            <div className="flex flex-col min-w-0">
              <span className="font-bold text-sm tracking-tight text-white truncate">
                {settings.lesName}
              </span>
              <span className={`text-[11px] ${themeColors.textMuted} font-medium truncate`}>
                Portal Tentor / Pengajar
              </span>
            </div>
          )}
        </div>
        {mobileOpen && (
          <button
            onClick={() => setMobileOpen(false)}
            className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X size={18} />
          </button>
        )}
      </div>

      {/* Nav Menu */}
      <div className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
        {(!collapsed || mobileOpen) && (
          <p className="text-[11px] uppercase font-bold tracking-wider text-slate-500 px-3 mb-2">
            Menu Pengajar
          </p>
        )}
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href;

          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className={`flex items-center ${collapsed && !mobileOpen ? "justify-center" : "gap-3"} px-3 py-2.5 rounded-xl text-[14px] font-medium transition-all relative group ${
                isActive
                  ? `${themeColors.bg} text-white shadow-sm font-bold`
                  : "text-slate-300 hover:text-white hover:bg-slate-800/70"
              }`}
              title={collapsed && !mobileOpen ? item.name : undefined}
            >
              <Icon className={`w-5 h-5 shrink-0 ${isActive ? "text-white" : "text-slate-400"}`} />
              {(!collapsed || mobileOpen) && <span className="truncate flex-1">{item.name}</span>}

              {/* Tooltip for Collapsed Sidebar */}
              {collapsed && !mobileOpen && (
                <div className="absolute left-full ml-3 px-3 py-1.5 bg-slate-800 text-slate-100 text-xs rounded-lg shadow-xl opacity-0 group-hover:opacity-100 pointer-events-none whitespace-nowrap z-50 transition-opacity">
                  {item.name}
                </div>
              )}
            </Link>
          );
        })}
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidenav */}
      <aside
        className={`hidden lg:flex flex-col sticky top-0 h-screen transition-all duration-300 z-30 ${
          collapsed ? "w-24" : "w-72"
        }`}
      >
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
          />
          <div className="fixed inset-y-0 left-0 w-80 max-w-[85vw] shadow-2xl z-10 animate-in slide-in-from-left duration-200">
            {sidebarContent}
          </div>
        </div>
      )}
    </>
  );
}
