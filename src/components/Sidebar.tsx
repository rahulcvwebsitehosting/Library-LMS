import React from "react";
import { BookOpen, Code2, BookMarked, Users, Layers, X } from "lucide-react";
import { AuthState, Role } from "../types";

interface SidebarProps {
  auth: AuthState;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  isOpen: boolean;
  onClose: () => void;
  onSwitchRole: (role: Role) => void;
  variant?: "desktop" | "mobile";
}

export const Sidebar: React.FC<SidebarProps> = ({ auth, activeTab, setActiveTab, isOpen, onClose, onSwitchRole, variant = "desktop" }) => {
  const navItems = [
    { id: "catalog", label: "Catalog", icon: BookOpen, role: null },
    { id: "my-loans", label: "My Loans", icon: BookMarked, role: Role.MEMBER },
    { id: "admin-borrows", label: "Borrows", icon: Layers, role: Role.ADMIN },
    { id: "users", label: "Users", icon: Users, role: Role.ADMIN },
    { id: "java-code", label: "Java Hub", icon: Code2, role: null }
  ].filter(item => item.role === null || (auth.user && auth.user.role === item.role));

  const content = (
    <div className="flex flex-col h-full">
      <div className="px-6 py-7 border-b border-[var(--border)]">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl  leading-normal " style={{ fontFamily: "var(--font-heading)" }}>
              LibCore
            </h2>
            <p className="text-xs mt-1 text-[var(--text-tertiary)]  font-medium" style={{ fontFamily: "var(--font-body)" }}>
              Management System
            </p>
          </div>
          {variant === "mobile" && (
            <button onClick={onClose} className="p-2 hover:bg-[var(--bg-tertiary)] transition-colors duration-500">
              <X className="w-4 h-4 text-[var(--text-secondary)]" strokeWidth={1} />
            </button>
          )}
        </div>
      </div>

      {auth.user && (
        <div className="px-6 py-5 border-b border-[var(--border)] space-y-4">
          <div className="flex items-center gap-3">
            <div className="avatar w-9 h-9 text-xs font-semibold" style={{ fontFamily: "var(--font-body)" }}>
              {auth.user.name.charAt(0).toUpperCase()}
            </div>
            <div className="min-w-0">
              <p className="text-sm font-medium text-[var(--text)] truncate leading-normal" style={{ fontFamily: "var(--font-body)" }}>
                {auth.user.name}
              </p>
              <p className="text-xs text-[var(--text-tertiary)]  font-medium leading-normal" style={{ fontFamily: "var(--font-body)" }}>
                {auth.user.role.toLowerCase()}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1 rounded-lg bg-[var(--bg-tertiary)] p-1" role="group" aria-label="View as">
            <button
              onClick={() => onSwitchRole(Role.MEMBER)}
              className={`flex-1 py-1.5 text-xs font-semibold rounded-md transition-all duration-200 leading-none
                ${auth.user.role === Role.MEMBER ? "bg-[var(--bg-secondary)] text-[var(--text)] shadow-sm" : "text-[var(--text-secondary)] hover:text-[var(--text)]"}`}
              style={{ fontFamily: "var(--font-body)" }}>
              Member
            </button>
            <button
              onClick={() => onSwitchRole(Role.ADMIN)}
              className={`flex-1 py-1.5 text-xs font-semibold rounded-md transition-all duration-200 leading-none
                ${auth.user.role === Role.ADMIN ? "bg-[var(--bg-secondary)] text-[var(--text)] shadow-sm" : "text-[var(--text-secondary)] hover:text-[var(--text)]"}`}
              style={{ fontFamily: "var(--font-body)" }}>
              Admin
            </button>
          </div>
        </div>
      )}

      <nav className="flex-1 p-4 space-y-0.5 overflow-y-auto">
        {navItems.map(item => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => { setActiveTab(item.id); if (variant === "mobile") onClose(); }}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 text-sm rounded-lg transition-all duration-200 group
                ${active
                  ? "text-[var(--text)] bg-[var(--bg-tertiary)] font-semibold"
                  : "text-[var(--text-secondary)] hover:text-[var(--text)] hover:bg-[var(--bg-tertiary)]/60"
                }`}
              style={{ fontFamily: "var(--font-body)" }}
            >
              <Icon
                className={`w-4 h-4 shrink-0 transition-colors duration-200 ${active ? "text-[var(--accent)]" : "text-[var(--text-tertiary)] group-hover:text-[var(--text-secondary)]"}`}
                strokeWidth={1.5}
              />
              {item.label}
            </button>
          );
        })}
      </nav>

      <div className="px-6 py-5 border-t border-[var(--border)]">
        <p className="text-xs text-[var(--text-tertiary)]  font-medium" style={{ fontFamily: "var(--font-body)" }}>
          v1.0 — LMS
        </p>
      </div>
    </div>
  );

  if (variant === "mobile") {
    return (
      <>
        <div className="fixed inset-0 bg-black/30 backdrop-blur-sm z-40 animate-fade-in" onClick={onClose} />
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
