"use client";

import React, { useEffect } from "react";
import { CheckCircle2, AlertCircle, Info, X } from "lucide-react";

export type NoticeType = "success" | "error" | "info";

export interface NoticeObject {
  type?: NoticeType;
  text: string;
}

export type NoticeProp = string | NoticeObject | null | undefined;

interface FloatingNoticeProps {
  notice: NoticeProp;
  type?: NoticeType;
  onClose?: () => void;
  duration?: number;
}

export function FloatingNotice({
  notice,
  type = "success",
  onClose,
  duration = 3500,
}: FloatingNoticeProps) {
  useEffect(() => {
    if (!notice || !duration || !onClose) return;
    const timer = setTimeout(() => {
      onClose();
    }, duration);
    return () => clearTimeout(timer);
  }, [notice, duration, onClose]);

  if (!notice) return null;

  const text = typeof notice === "string" ? notice : notice.text;
  const resolvedType: NoticeType =
    typeof notice === "string" ? type : notice.type || type;

  const styleConfig = {
    success: {
      bg: "bg-emerald-600 dark:bg-emerald-600 text-white border-emerald-500/40",
      shadow: "shadow-emerald-950/25",
      icon: <CheckCircle2 className="w-5 h-5 shrink-0 text-white" />,
    },
    error: {
      bg: "bg-rose-600 dark:bg-rose-600 text-white border-rose-500/40",
      shadow: "shadow-rose-950/25",
      icon: <AlertCircle className="w-5 h-5 shrink-0 text-white" />,
    },
    info: {
      bg: "bg-blue-600 dark:bg-blue-600 text-white border-blue-500/40",
      shadow: "shadow-blue-950/25",
      icon: <Info className="w-5 h-5 shrink-0 text-white" />,
    },
  }[resolvedType] || {
    bg: "bg-emerald-600 dark:bg-emerald-600 text-white border-emerald-500/40",
    shadow: "shadow-emerald-950/25",
    icon: <CheckCircle2 className="w-5 h-5 shrink-0 text-white" />,
  };

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed top-4 left-4 right-4 sm:left-auto sm:right-6 sm:w-auto sm:max-w-md z-[9999] pointer-events-none"
    >
      <div
        className={`pointer-events-auto flex items-center justify-between gap-3 px-4 py-3 sm:py-3.5 rounded-2xl shadow-2xl border ${styleConfig.bg} ${styleConfig.shadow} animate-in fade-in slide-in-from-top-4 duration-300 backdrop-blur-xs`}
      >
        <div className="flex items-center gap-2.5 min-w-0">
          {styleConfig.icon}
          <span className="text-xs sm:text-sm font-semibold tracking-wide leading-snug break-words">
            {text}
          </span>
        </div>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-lg text-white/80 hover:text-white hover:bg-white/15 transition-colors cursor-pointer shrink-0 ml-1"
            aria-label="Tutup notifikasi"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
}
