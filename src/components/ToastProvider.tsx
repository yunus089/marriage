"use client";

import { useEffect, useState, useCallback } from "react";
import { TOAST_EVENT, ToastPayload } from "@/hooks/useToast";
import { CheckCircle, XCircle, Info, AlertTriangle, X } from "lucide-react";

const ICONS: Record<ToastPayload["type"], React.ReactNode> = {
  success: <CheckCircle className="w-4 h-4 shrink-0" />,
  error: <XCircle className="w-4 h-4 shrink-0" />,
  info: <Info className="w-4 h-4 shrink-0" />,
  warning: <AlertTriangle className="w-4 h-4 shrink-0" />,
};

const STYLES: Record<ToastPayload["type"], string> = {
  success:
    "bg-[#0d1a12] border-emerald-500/30 text-emerald-400 shadow-emerald-500/10",
  error:
    "bg-[#1a0d0d] border-red-500/30 text-red-400 shadow-red-500/10",
  info:
    "bg-[#0d1020] border-blue-500/30 text-blue-400 shadow-blue-500/10",
  warning:
    "bg-[#1a160d] border-amber-500/30 text-[#e2b755] shadow-amber-500/10",
};

export default function ToastProvider() {
  const [toasts, setToasts] = useState<ToastPayload[]>([]);

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  useEffect(() => {
    const handler = (e: Event) => {
      const payload = (e as CustomEvent<ToastPayload>).detail;
      setToasts((prev) => [...prev.slice(-4), payload]); // max 5 visible

      const duration = payload.duration ?? 4000;
      setTimeout(() => removeToast(payload.id), duration);
    };

    window.addEventListener(TOAST_EVENT, handler);
    return () => window.removeEventListener(TOAST_EVENT, handler);
  }, [removeToast]);

  if (toasts.length === 0) return null;

  return (
    <div
      className="fixed bottom-5 right-5 z-[9999] flex flex-col gap-2.5 pointer-events-none"
      aria-live="polite"
      aria-atomic="false"
    >
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={`pointer-events-auto flex items-start gap-3 rounded-2xl border px-4 py-3.5 text-[13px] font-medium shadow-xl backdrop-blur-sm min-w-[280px] max-w-[380px] animate-slide-up ${STYLES[toast.type]}`}
        >
          {ICONS[toast.type]}
          <span className="flex-1 leading-snug">{toast.message}</span>
          <button
            onClick={() => removeToast(toast.id)}
            className="ml-1 opacity-50 hover:opacity-100 transition-opacity cursor-pointer"
            aria-label="Schließen"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      ))}
    </div>
  );
}
