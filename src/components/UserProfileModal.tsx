import React, { useState, useEffect } from "react";
import { X, User as UserIcon, Shield, Save } from "lucide-react";
import { AuthState, Role } from "../types";

interface UserProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  auth: AuthState;
  onUpdateUser: (userData: Partial<User>) => Promise<void>;
}

interface User {
  id: number;
  name: string;
  email: string;
  role: Role;
  isActive: boolean;
  createdAt?: string;
}

export const UserProfileModal: React.FC<UserProfileModalProps> = ({
  isOpen,
  onClose,
  auth,
  onUpdateUser
}) => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  useEffect(() => {
    if (auth.user && isOpen) {
      setName(auth.user.name);
      setEmail(auth.user.email);
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setErrorMsg(null);
      setSuccessMsg(null);
    }
  }, [auth.user, isOpen]);

  if (!isOpen || !auth.user) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    if (newPassword) {
      if (newPassword.length < 6) {
        setErrorMsg("Password must be at least 6 characters");
        return;
      }
      if (newPassword !== confirmPassword) {
        setErrorMsg("Passwords do not match");
        return;
      }
    }

    setLoading(true);
    try {
      await onUpdateUser({
        id: auth.user!.id,
        name,
        email
      });
      setSuccessMsg("Profile updated successfully!");
      setTimeout(onClose, 1500);
    } catch (err: any) {
      setErrorMsg(err.message || "Failed to update profile");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black bg-opacity-50">
      <div className="bg-surface rounded-lg w-full max-w-md overflow-hidden shadow-2xl">
        {/* Header */}
        <div className="px-6 py-4 border-b border-border flex items-center justify-between">
          <h2 className="text-lg font-bold flex items-center gap-2">
            {auth.user.role === Role.ADMIN ? (
              <Shield className="w-5 h-5 text-warning" />
            ) : (
              <UserIcon className="w-5 h-5 text-primary" />
            )}
            User Profile
          </h2>
          <button onClick={onClose} className="p-1 text-text-light hover:text-text rounded-lg">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {errorMsg && (
            <div className="p-3 bg-danger/10 border border-danger/20 rounded-lg text-sm text-danger">
              {errorMsg}
            </div>
          )}
          {successMsg && (
            <div className="p-3 bg-secondary/10 border border-secondary/20 rounded-lg text-sm text-secondary">
              {successMsg}
            </div>
          )}

          {/* Profile Info */}
          <div className="flex items-center gap-4 p-4 bg-background rounded-lg border border-border">
            <div className="w-16 h-16 bg-primary rounded-full flex items-center justify-center text-white text-xl font-semibold">
              {auth.user.name.charAt(0).toUpperCase()}
            </div>
            <div className="flex-1">
              <p className="font-medium">{auth.user.name}</p>
              <p className="text-sm text-text-light">{auth.user.email}</p>
              <p className="text-xs text-text-lighter mt-1">
                Role: <span className="font-medium">{auth.user.role}</span>
                {auth.user.createdAt && ` • Member since: ${new Date(auth.user.createdAt).toLocaleDateString()}`}
              </p>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Full Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="form-control"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Email Address</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="form-control"
            />
          </div>

          <div className="pt-4 flex items-center justify-end gap-3 border-t border-border">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-surface hover:bg-surface-hover text-text-light rounded-lg text-sm font-medium"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-5 py-2 bg-primary hover:bg-primary-hover text-white rounded-lg text-sm font-semibold transition-all disabled:opacity-50 flex items-center gap-2"
            >
              <Save className="w-4 h-4" />
              {loading ? "Saving..." : "Update Profile"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};