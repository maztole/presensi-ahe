"use client";

import React from "react";
import { Sun, Moon } from "lucide-react";
import { useThemeCMS } from "@/context/ThemeContext";

export function TutorFloatingThemeToggle() {
  const { settings, toggleMode } = useThemeCMS();

  return (
    <div className="fixed bottom-20 inset-x-0 pointer-events-none z-30">
      <div className="max-w-xl mx-auto px-4 flex justify-end">
        <button
          onClick={toggleMode}
          type="button"
          className="pointer-events-auto w-11 h-11 rounded-full bg-white/90 dark:bg-slate-850/90 backdrop-blur-md text-slate-600 dark:text-slate-300 shadow-md shadow-slate-900/5 dark:shadow-black/20 border border-slate-200/70 dark:border-slate-700/60 flex items-center justify-center hover:scale-105 active:scale-95 transition-all cursor-pointer"
          title={settings.mode === "dark" ? "Beralih ke Mode Terang" : "Beralih ke Mode Gelap"}
          aria-label="Ganti mode tema"
        >
          {settings.mode === "dark" ? (
            <Sun size={19} className="text-amber-400" />
          ) : (
            <Moon size={19} className="text-sky-700 dark:text-sky-300" />
          )}
        </button>
      </div>
    </div>
  );
}
