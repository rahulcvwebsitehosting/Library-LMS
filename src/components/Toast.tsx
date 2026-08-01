import React from "react";
import { CheckCircle2, AlertCircle, Info, AlertTriangle } from "lucide-react";

interface ToastProps { message: string; type: "success" | "error" | "info" | "warning"; }

export const Toast: React.FC<ToastProps> = ({ message, type }) => {
  const config = {
    success: { icon: CheckCircle2, bg: "bg-emerald-50 dark:bg-emerald-950/40", border: "border-emerald-200 dark:border-emerald-800", text: "text-emerald-700 dark:text-emerald-300" },
    error: { icon: AlertCircle, bg: "bg-red-50 dark:bg-red-950/40", border: "border-red-200 dark:border-red-800", text: "text-red-700 dark:text-red-300" },
    warning: { icon: AlertTriangle, bg: "bg-amber-50 dark:bg-amber-950/40", border: "border-amber-200 dark:border-amber-800", text: "text-amber-700 dark:text-amber-300" },
    info: { icon: Info, bg: "bg-blue-50 dark:bg-blue-950/40", border: "border-blue-200 dark:border-blue-800", text: "text-blue-700 dark:text-blue-300" },
  };
  const c = config[type];
  const Icon = c.icon;

  return (
    <div className="toast-container animate-slide-up">
      <div className={`flex items-center gap-3 px-4 py-3 rounded-xl shadow-lg border ${c.bg} ${c.border} ${c.text} backdrop-blur-sm`}>
        <Icon className="w-5 h-5 shrink-0" />
        <span className="text-sm font-semibold">{message}</span>
      </div>
    </div>
  );
};
