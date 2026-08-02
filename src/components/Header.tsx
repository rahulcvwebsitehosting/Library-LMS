import React from "react";
import { Moon, Sun, Menu } from "lucide-react";
import { AuthState, Theme } from "../types";

interface HeaderProps {
  auth: AuthState;
  onOpenProfile: () => void;
  onToggleSidebar: () => void;
  onToggleTheme: () => void;
  theme: Theme;
}

export const Header: React.FC<HeaderProps> = ({ auth, onOpenProfile, onToggleSidebar, onToggleTheme, theme }) => {
  return (
    <header className="header">
      <div className="h-full flex items-center justify-between max-w-[1280px] mx-auto px-6 sm:px-8 md:px-10 lg:px-12">

        <div className="flex items-center gap-4">
          <button onClick={onToggleSidebar}
            className="md:hidden p-2 text-[var(--text-secondary)] hover:text-[var(--text)] transition-colors duration-200">
            <Menu className="w-5 h-5" strokeWidth={1.5} />
          </button>
          <span className="hidden sm:inline text-sm font-semibold text-[var(--text)]" style={{ fontFamily: "var(--font-body)" }}>
            Library Management
          </span>
        </div>

        <div className="flex items-center gap-1">
          <button onClick={onToggleTheme}
            className="p-2.5 rounded-lg text-[var(--text-secondary)] hover:text-[var(--text)] hover:bg-[var(--bg-tertiary)] transition-colors duration-200"
            title={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}>
            {theme === 'light' ? <Moon className="w-4 h-4" strokeWidth={1.5} /> : <Sun className="w-4 h-4" strokeWidth={1.5} />}
          </button>

          <button onClick={onOpenProfile}
            className="flex items-center gap-2.5 pl-2 pr-3 py-1.5 rounded-lg hover:bg-[var(--bg-tertiary)] transition-colors duration-200">
            <div className="avatar w-8 h-8 text-xs font-semibold" style={{ fontFamily: "var(--font-body)" }}>
              {auth.user?.name.charAt(0).toUpperCase() || "L"}
            </div>
            <span className="hidden sm:inline text-sm font-medium text-[var(--text)]" style={{ fontFamily: "var(--font-body)" }}>
              {auth.user?.name || "Guest"}
            </span>
          </button>
        </div>
      </div>
    </header>
  );
};
