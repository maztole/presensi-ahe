"use client";

import React, { createContext, useContext, useState, useEffect } from "react";

export type AccentColor = "blue" | "emerald" | "indigo" | "violet" | "rose" | "amber";

export interface ThemeSettings {
  lesName: string;
  lesTagline: string;
  accentColor: AccentColor;
  mode: "light" | "dark";
  sidebarMode: "light" | "dark";
  lateToleranceMinutes: number;
}

export interface ThemeColors {
  name: string;
  bg: string;
  hover: string;
  text: string;
  textMuted: string;
  border: string;
  ring: string;
  shadow: string;
  gradient: string;
  logoGradient: string;
  badgeBg: string;
  badgeText: string;
  badgeBorder: string;
}

export const colorThemes: Record<AccentColor, ThemeColors> = {
  blue: {
    name: "Pastel Sky",
    bg: "bg-sky-500/90 hover:bg-sky-500",
    hover: "hover:bg-sky-600/90",
    text: "text-sky-700 dark:text-sky-300",
    textMuted: "text-sky-500 dark:text-sky-400/70",
    border: "border-sky-200 dark:border-sky-800/60",
    ring: "focus:ring-sky-400/50",
    shadow: "shadow-sky-500/15",
    gradient: "from-sky-400 via-sky-300 to-indigo-400",
    logoGradient: "from-sky-400 to-indigo-400",
    badgeBg: "bg-sky-100/80 dark:bg-sky-950/50",
    badgeText: "text-sky-700 dark:text-sky-300",
    badgeBorder: "border-sky-200/80 dark:border-sky-800/50",
  },
  emerald: {
    name: "Pastel Sage",
    bg: "bg-emerald-500/85 hover:bg-emerald-500",
    hover: "hover:bg-emerald-600/85",
    text: "text-emerald-700 dark:text-emerald-300",
    textMuted: "text-emerald-500 dark:text-emerald-400/70",
    border: "border-emerald-200 dark:border-emerald-800/60",
    ring: "focus:ring-emerald-400/50",
    shadow: "shadow-emerald-500/15",
    gradient: "from-emerald-400 via-teal-300 to-emerald-500",
    logoGradient: "from-emerald-400 to-teal-400",
    badgeBg: "bg-emerald-100/80 dark:bg-emerald-950/50",
    badgeText: "text-emerald-700 dark:text-emerald-300",
    badgeBorder: "border-emerald-200/80 dark:border-emerald-800/50",
  },
  indigo: {
    name: "Pastel Lavender",
    bg: "bg-indigo-500/85 hover:bg-indigo-500",
    hover: "hover:bg-indigo-600/85",
    text: "text-indigo-700 dark:text-indigo-300",
    textMuted: "text-indigo-500 dark:text-indigo-400/70",
    border: "border-indigo-200 dark:border-indigo-800/60",
    ring: "focus:ring-indigo-400/50",
    shadow: "shadow-indigo-500/15",
    gradient: "from-indigo-400 via-purple-300 to-indigo-500",
    logoGradient: "from-indigo-400 to-purple-400",
    badgeBg: "bg-indigo-100/80 dark:bg-indigo-950/50",
    badgeText: "text-indigo-700 dark:text-indigo-300",
    badgeBorder: "border-indigo-200/80 dark:border-indigo-800/50",
  },
  violet: {
    name: "Pastel Lilac",
    bg: "bg-violet-500/85 hover:bg-violet-500",
    hover: "hover:bg-violet-600/85",
    text: "text-violet-700 dark:text-violet-300",
    textMuted: "text-violet-500 dark:text-violet-400/70",
    border: "border-violet-200 dark:border-violet-800/60",
    ring: "focus:ring-violet-400/50",
    shadow: "shadow-violet-500/15",
    gradient: "from-violet-400 via-pink-300 to-violet-500",
    logoGradient: "from-violet-400 to-pink-400",
    badgeBg: "bg-violet-100/80 dark:bg-violet-950/50",
    badgeText: "text-violet-700 dark:text-violet-300",
    badgeBorder: "border-violet-200/80 dark:border-violet-800/50",
  },
  rose: {
    name: "Pastel Rose",
    bg: "bg-rose-400/90 hover:bg-rose-400",
    hover: "hover:bg-rose-500/90",
    text: "text-rose-700 dark:text-rose-300",
    textMuted: "text-rose-500 dark:text-rose-400/70",
    border: "border-rose-200 dark:border-rose-800/60",
    ring: "focus:ring-rose-400/50",
    shadow: "shadow-rose-400/15",
    gradient: "from-rose-400 via-pink-300 to-rose-500",
    logoGradient: "from-rose-400 to-pink-400",
    badgeBg: "bg-rose-100/80 dark:bg-rose-950/50",
    badgeText: "text-rose-700 dark:text-rose-300",
    badgeBorder: "border-rose-200/80 dark:border-rose-800/50",
  },
  amber: {
    name: "Pastel Peach",
    bg: "bg-amber-500/85 hover:bg-amber-500",
    hover: "hover:bg-amber-600/85",
    text: "text-amber-800 dark:text-amber-300",
    textMuted: "text-amber-600 dark:text-amber-400/70",
    border: "border-amber-200 dark:border-amber-800/60",
    ring: "focus:ring-amber-400/50",
    shadow: "shadow-amber-500/15",
    gradient: "from-amber-400 via-orange-300 to-amber-500",
    logoGradient: "from-amber-400 to-orange-400",
    badgeBg: "bg-amber-100/80 dark:bg-amber-950/50",
    badgeText: "text-amber-800 dark:text-amber-300",
    badgeBorder: "border-amber-200/80 dark:border-amber-800/50",
  },
};

interface ThemeContextType {
  settings: ThemeSettings;
  themeColors: ThemeColors;
  toggleMode: () => void;
  updateSettings: (newSettings: Partial<ThemeSettings>) => void;
  resetSettings: () => void;
}

export const defaultThemeSettings: ThemeSettings = {
  lesName: "Bimbel Anak Hebat",
  lesTagline: "Sistem Presensi & Manajemen Bimbel",
  accentColor: "blue",
  mode: "light",
  sidebarMode: "dark",
  lateToleranceMinutes: 15,
};

const defaultSettings = defaultThemeSettings;

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [settings, setSettings] = useState<ThemeSettings>(defaultSettings);

  // Apply dark class helper
  const applyThemeMode = (mode: "light" | "dark") => {
    if (typeof document !== "undefined") {
      const root = document.documentElement;
      if (mode === "dark") {
        root.classList.add("dark");
      } else {
        root.classList.remove("dark");
      }
    }
  };

  useEffect(() => {
    if (typeof window === "undefined") return;

    try {
      const saved = window.localStorage.getItem("epresensi_theme_cms");
      if (saved) {
        const parsed = JSON.parse(saved) as Partial<ThemeSettings>;
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setSettings({ ...defaultSettings, ...parsed });
      }
    } catch (error) {
      console.error("Failed to parse saved theme settings", error);
    }

    applyThemeMode(defaultSettings.mode);
  }, []);

  useEffect(() => {
    if (typeof window !== "undefined") {
      window.localStorage.setItem("epresensi_theme_cms", JSON.stringify(settings));
    }
    applyThemeMode(settings.mode);
  }, [settings]);

  const updateSettings = (newSettings: Partial<ThemeSettings>) => {
    setSettings((prev) => {
      const updated = { ...prev, ...newSettings };
      if (newSettings.mode) {
        applyThemeMode(newSettings.mode);
      }
      return updated;
    });
  };

  const toggleMode = () => {
    updateSettings({ mode: settings.mode === "dark" ? "light" : "dark" });
  };

  const resetSettings = () => {
    setSettings(defaultSettings);
    localStorage.removeItem("epresensi_theme_cms");
    applyThemeMode(defaultSettings.mode);
  };

  const currentThemeColors = colorThemes[settings.accentColor] || colorThemes.blue;

  return (
    <ThemeContext.Provider
      value={{
        settings,
        themeColors: currentThemeColors,
        toggleMode,
        updateSettings,
        resetSettings,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export function useThemeCMS() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error("useThemeCMS must be used within a ThemeProvider");
  }
  return context;
}

