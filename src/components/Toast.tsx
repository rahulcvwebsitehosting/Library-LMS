import React from "react";
import { CheckCircle2, AlertCircle, Info, AlertTriangle } from "lucide-react";

interface ToastProps { message: string; type: "success" | "error" | "info" | "warning"; }

export const Toast: React.FC<ToastProps> = ({ message, type }) => {
  const config = {
    success: { icon: CheckCircle2, border: "border-[var(--color-success)]/30", text: "text-[var(--color-success)]" },
    error:   { icon: AlertCircle,   border: "border-[var(--color-danger)]/30",  text: "text-[var(--color-danger)]" },
    warning: { icon: AlertTriangle, border: "border-[var(--color-warning)]/30", text: "text-[var(--color-warning)]" },
    info:    { icon: Info,          border: "border-[var(--border-strong)]",    text: "text-[var(--text)]" },
  };
  const c = config[type];
  const Icon = c.icon;

  return (
    <div className="toast-container animate-slide-up">
      <div className={`flex items-center gap-3 px-5 py-3.5 bg-[var(--bg)] border ${c.border} shadow-[0_4px_24px_rgba(0,0,0,0.08)] ${c.text}`}>
        <Icon className="w-4 h-4 shrink-0" strokeWidth={1.5} />
        <span className="text-sm font-medium tracking-[0.02em]" style={{ fontFamily: "var(--font-body)" }}>
          {message}
        </span>
      </div>
    </div>
  );
};
