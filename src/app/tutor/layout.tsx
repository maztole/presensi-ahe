"use client";

import React from "react";
import { ThemeProvider } from "@/context/ThemeContext";
import { TutorBottomNav } from "@/components/tutor/TutorBottomNav";
import { TutorFloatingThemeToggle } from "@/components/tutor/TutorFloatingThemeToggle";

function TutorLayoutContent({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-slate-200/70 dark:bg-slate-950 flex justify-center transition-colors text-slate-900 dark:text-slate-100">
      {/* Bounded Web App Shell (Portrait Centered Frame with Side Borders) */}
      <div className="w-full max-w-xl min-h-screen bg-slate-50 dark:bg-slate-900/70 sm:border-x border-slate-200/90 dark:border-slate-800/80 sm:shadow-[0_0_40px_rgba(15,23,42,0.06)] dark:sm:shadow-[0_0_40px_rgba(0,0,0,0.45)] flex flex-col relative">
        {/* Main Content Area */}
        <main className="flex-1 w-full px-4 pt-5 sm:pt-6 pb-24 space-y-4">
          {children}
        </main>

        {/* Floating Theme Toggle (Above Bottom Nav, Bottom Right) */}
        <TutorFloatingThemeToggle />

        {/* Bottom Navigation Bar */}
        <TutorBottomNav />
      </div>
    </div>
  );
}

export default function TutorLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ThemeProvider>
      <TutorLayoutContent>{children}</TutorLayoutContent>
    </ThemeProvider>
  );
}
