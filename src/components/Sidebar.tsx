import React from "react";
import { BookOpen, Shield, Code2, BookMarked, Users, Layers, X, Library } from "lucide-react";
import { AuthState, Role } from "../types";

interface SidebarProps {
  auth: AuthState;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  isOpen: boolean;
  onClose: () => void;
  variant?: "desktop" | "mobile";
}

export const Sidebar: React.FC<SidebarProps> = ({ auth, activeTab, setActiveTab, isOpen, onClose, variant = "desktop" }) => {
  const navItems = [
    { id: "catalog", label: "Catalog", icon: BookOpen, role: null },
    { id: "my-loans", label: "My Loans", icon: BookMarked, role: Role.MEMBER },
    { id: "admin-borrows", label: "Borrow Management", icon: Layers, role: Role.ADMIN },
    { id: "users", label: "Users", icon: Users, role: Role.ADMIN },
    { id: "java-code", label: "Java Backend", icon: Code2, role: null }
  ].filter(item => item.role === null || (auth.user && auth.user.role === item.role));

  const content = (
    <div className="flex flex-col h-full">
      <div className="p-5 border-b border-[var(--border)] bg-gradient-to-b from-[var(--bg-secondary)] to-[var(--bg)]">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg shadow-indigo-500/20">
              <Library className="w-5 h-5 text-white" />
            </div>
            <div>
              <span className="font-extrabold text-base tracking-tight">LibCore</span>
              <p className="text-[10px] text-[var(--text-tertiary)] font-medium tracking-wide uppercase">Management System</p>
            </div>
          </div>
          {variant === "mobile" && (
            <button onClick={onClose} className="p-2 rounded-lg hover:bg-[var(--bg-tertiary)] transition-colors">
              <X className="w-5 h-5 text-[var(--text-secondary)]" />
            </button>
          )}
        </div>
      </div>

      {auth.user && (
        <div className="px-5 py-4 border-b border-[var(--border)] bg-[var(--bg)]">
          <div className="flex items-center gap-3">
            <div className="avatar w-10 h-10 text-sm">{auth.user.name.charAt(0).toUpperCase()}</div>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-[var(--text)] truncate">{auth.user.name}</p>
              <p className="text-xs text-[var(--text-tertiary)] font-medium capitalize">{auth.user.role.toLowerCase()}</p>
            </div>
          </div>
        </div>
      )}

      <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => { setActiveTab(item.id); if (variant === "mobile") onClose(); }}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-semibold transition-all duration-200
                ${active
                  ? "bg-gradient-to-r from-indigo-500/10 to-purple-500/5 text-indigo-600 dark:text-indigo-400 shadow-sm border border-indigo-200 dark:border-indigo-800/30"
                  : "text-[var(--text-secondary)] hover:bg-[var(--bg-tertiary)] hover:text-[var(--text)] border border-transparent"
                }`}
            >
              <Icon className={`w-[18px] h-[18px] shrink-0 ${active ? "text-indigo-500" : ""}`} />
              {item.label}
              {active && (
                <div className="ml-auto w-1.5 h-1.5 rounded-full bg-indigo-500" />
              )}
            </button>
          );
        })}
      </nav>

      <div className="p-4 border-t border-[var(--border)]">
        <div className="rounded-lg bg-[var(--bg)] border border-[var(--border)] px-3 py-2.5">
          <p className="text-[10px] text-[var(--text-tertiary)] text-center font-medium">Library Management v1.0</p>
        </div>
      </div>
    </div>
  );

  if (variant === "mobile") {
    return (
      <>
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-40 animate-fade-in" onClick={onClose} />
        <div className="sidebar sidebar-mobile animate-slide-up">
          {content}
        </div>
      </>
    );
  }

  return (
    <div className="sidebar hidden md:flex">
      {content}
    </div>
  );
};
