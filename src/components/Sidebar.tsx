import React from "react";
import { BookOpen, Shield, User as UserIcon, Code2, BookMarked, Users, Layers, X } from "lucide-react";
import { AuthState, Role } from "../types";

interface SidebarProps {
  auth: AuthState;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  isOpen: boolean;
  onClose: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  auth,
  activeTab,
  setActiveTab,
  isOpen,
  onClose
}) => {
  const navItems = [
    { id: "catalog", label: "Book Catalog", icon: <BookOpen className="w-5 h-5" />, role: null },
    { id: "my-loans", label: "My Loans", icon: <BookMarked className="w-5 h-5" />, role: Role.MEMBER },
    { id: "admin-borrows", label: "Borrow Management", icon: <Layers className="w-5 h-5" />, role: Role.ADMIN },
    { id: "users", label: "User Management", icon: <Users className="w-5 h-5" />, role: Role.ADMIN },
    { id: "java-code", label: "Java Backend", icon: <Code2 className="w-5 h-5" />, role: null }
  ].filter(item => item.role === null || (auth.user && auth.user.role === item.role));

  return (
    <>
      {/* Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-40 md:hidden"
          onClick={onClose}
        ></div>
      )}

      {/* Sidebar */}
      <div className={`fixed inset-y-0 left-0 z-50 w-64 bg-surface border-r border-border transform transition-transform duration-200 ease-in-out ${isOpen ? "translate-x-0" : "-translate-x-full"} md:translate-x-0`}>
        {/* Close Button */}
        <div className="p-4 border-b border-border flex items-center justify-between md:hidden">
          <h2 className="text-lg font-semibold">Menu</h2>
          <button onClick={onClose} className="p-1">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* User Profile */}
        {auth.user && (
          <div className="p-4 border-b border-border">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-primary rounded-full flex items-center justify-center text-white font-semibold">
                {auth.user.name.charAt(0).toUpperCase()}
              </div>
              <div>
                <p className="font-medium">{auth.user.name}</p>
                <p className="text-sm text-text-light">{auth.user.role}</p>
              </div>
            </div>
          </div>
        )}

        {/* Navigation */}
        <nav className="p-2">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => {
                setActiveTab(item.id);
                onClose();
              }}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg mb-1 ${activeTab === item.id ? 'bg-primary text-white' : 'hover:bg-surface-hover'}`}
            >
              {item.icon}
              <span>{item.label}</span>
            </button>
          ))}
        </nav>
      </div>
    </>
  );
};