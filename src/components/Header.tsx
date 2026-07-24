import React from "react";
import { BookOpen, User, LogOut } from "lucide-react";
import { AuthState } from "../types";

interface HeaderProps {
  auth: AuthState;
  onOpenAuthModal: () => void;
  onLogout: () => void;
  onOpenProfile: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  auth,
  onOpenAuthModal,
  onLogout,
  onOpenProfile
}) => {
  return (
    <header className="bg-surface border-b border-border sticky top-0 z-30">
      <div className="container mx-auto px-4 py-3 flex items-center justify-between">
        {/* Logo & Brand */}
        <div className="flex items-center space-x-3">
          <div className="p-2 bg-primary rounded-lg text-white">
            <BookOpen className="w-6 h-6" />
          </div>
          <div>
            <span className="font-bold text-lg tracking-tight flex items-center gap-1.5">
              LibCore
              <span className="text-xs px-2 py-0.5 rounded-full bg-primary/20 text-primary font-medium border border-primary/30">
                Spring Boot 3
              </span>
            </span>
            <p className="text-xs text-text-light hidden sm:block">Library Management System</p>
          </div>
        </div>

        {/* Auth Controls */}
        <div className="flex items-center space-x-3">
          {auth.user ? (
            <div className="flex items-center space-x-2">
              <button
                onClick={onOpenProfile}
                className="flex items-center space-x-2 px-3 py-1.5 bg-surface-hover rounded-lg text-sm font-medium hover:bg-surface-hover/80"
                title="Profile"
              >
                <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center text-white text-sm font-semibold">
                  {auth.user.name.charAt(0).toUpperCase()}
                </div>
                <span className="hidden sm:block">{auth.user.name}</span>
              </button>
              <button
                onClick={onLogout}
                title="Sign out"
                className="p-2 text-text-light hover:text-danger hover:bg-surface-hover rounded-lg"
              >
                <LogOut className="w-5 h-5" />
              </button>
            </div>
          ) : (
            <button
              onClick={onOpenAuthModal}
              className="flex items-center space-x-2 px-4 py-2 bg-primary hover:bg-primary-hover text-white rounded-lg text-sm font-medium transition-colors"
            >
              <User className="w-4 h-4" />
              <span>Sign In</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
};