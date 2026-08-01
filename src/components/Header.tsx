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
    <header className="header">
      <div className="h-full flex items-center justify-between max-w-[1280px] mx-auto px-6 sm:px-8 md:px-10 lg:px-12">

        <div className="flex items-center gap-4">
          <button onClick={onToggleSidebar}
            className="md:hidden p-2 text-[var(--text-secondary)] hover:text-[var(--text)] transition-colors duration-500">
            <Menu className="w-5 h-5" strokeWidth={1.5} />
          </button>
          <span className="text-[10px] font-medium text-[var(--text-tertiary)] uppercase tracking-[0.25em] hidden sm:inline" style={{ fontFamily: "var(--font-body)" }}>
            Library Management
          </span>
        </div>

        <div className="flex items-center gap-1">
          <button onClick={onToggleTheme}
            className="p-2 text-[var(--text-secondary)] hover:text-[var(--text)] transition-colors duration-500"
            title={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}>
            {theme === 'light' ? <Moon className="w-4 h-4" strokeWidth={1.5} /> : <Sun className="w-4 h-4" strokeWidth={1.5} />}
          </button>

          {auth.user ? (
            <div className="flex items-center gap-1">
              <button onClick={onOpenProfile}
                className="flex items-center gap-2.5 px-3 py-1.5 hover:bg-[var(--bg-secondary)] transition-colors duration-500">
                <div className="w-8 h-8 flex items-center justify-center bg-[var(--bg-inverse)] text-[var(--text-inverse)] text-xs font-medium tracking-wider" style={{ fontFamily: "var(--font-body)" }}>
                  {auth.user.name.charAt(0).toUpperCase()}
                </div>
                <span className="hidden sm:inline text-sm font-medium text-[var(--text)]" style={{ fontFamily: "var(--font-body)" }}>
                  {auth.user.name}
                </span>
              </button>
              <button onClick={onLogout}
                className="p-2 text-[var(--text-secondary)] hover:text-[var(--color-danger)] transition-colors duration-500"
                title="Sign out">
                <LogOut className="w-4 h-4" strokeWidth={1.5} />
              </button>
            </div>
          ) : (
            <button onClick={onOpenAuthModal} className="btn btn-primary">
              <span className="flex items-center gap-2">
                <User className="w-3.5 h-3.5" strokeWidth={1.5} />
                Sign In
              </span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
