import React from "react";
import { LogOut, User, Moon, Sun, Menu } from "lucide-react";
import { AuthState, Theme } from "../types";

interface HeaderProps {
  auth: AuthState;
  onOpenAuthModal: () => void;
  onLogout: () => void;
  onOpenProfile: () => void;
  onToggleSidebar: () => void;
  onToggleTheme: () => void;
  theme: Theme;
}

export const Header: React.FC<HeaderProps> = ({ auth, onOpenAuthModal, onLogout, onOpenProfile, onToggleSidebar, onToggleTheme, theme }) => {
  return (
    <header className="header bg-[var(--bg)]/90 backdrop-blur-lg supports-[backdrop-filter]:bg-[var(--bg)]/80">
      <div className="px-4 md:px-6 h-full flex items-center justify-between">

        {/* Left: mobile menu + breadcrumb */}
        <div className="flex items-center gap-3">
          <button onClick={onToggleSidebar} className="md:hidden p-2 rounded-lg hover:bg-[var(--bg-tertiary)] transition-colors text-[var(--text-secondary)]">
            <Menu className="w-5 h-5" />
          </button>
          <span className="hidden sm:inline text-xs font-medium text-[var(--text-tertiary)] uppercase tracking-wider">Library Management System</span>
        </div>

        {/* Right: actions */}
        <div className="flex items-center gap-1">
          <button onClick={onToggleTheme}
            className="p-2 rounded-lg hover:bg-[var(--bg-tertiary)] text-[var(--text-secondary)] transition-colors"
            title={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}>
            {theme === 'light' ? <Moon className="w-[18px] h-[18px]" /> : <Sun className="w-[18px] h-[18px]" />}
          </button>

          {auth.user ? (
            <div className="flex items-center gap-1.5">
              <button onClick={onOpenProfile}
                className="flex items-center gap-2.5 px-3 py-1.5 rounded-lg hover:bg-[var(--bg-tertiary)] transition-colors">
                <div className="avatar w-8 h-8 text-xs">{auth.user.name.charAt(0).toUpperCase()}</div>
                <span className="hidden sm:inline font-semibold text-sm text-[var(--text)]">{auth.user.name}</span>
              </button>
              <button onClick={onLogout}
                className="p-2 rounded-lg hover:bg-red-50 dark:hover:bg-red-950/30 text-[var(--text-secondary)] hover:text-red-500 transition-colors"
                title="Sign out">
                <LogOut className="w-[18px] h-[18px]" />
              </button>
            </div>
          ) : (
            <button onClick={onOpenAuthModal} className="btn btn-primary text-sm px-4 py-2">
              <User className="w-[18px] h-[18px]" />
              <span>Sign In</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
