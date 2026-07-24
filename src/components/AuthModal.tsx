import React, { useState } from "react";
import { X, LogIn, UserPlus, Shield, User as UserIcon } from "lucide-react";
import { Role, AuthState } from "../types";

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLoginSuccess: (authData: AuthState) => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  onClose,
  onLoginSuccess
}) => {
  const [isRegister, setIsRegister] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<Role>(Role.MEMBER);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setLoading(true);

    const endpoint = isRegister ? "/api/auth/register" : "/api/auth/login";
    const payload = isRegister ? { name, email, password, role } : { email, password };

    try {
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || "Authentication failed");
      }

      const authState: AuthState = {
        token: data.token,
        user: {
          id: data.id,
          name: data.name,
          email: data.email,
          role: data.role,
          isActive: true
        }
      };

      localStorage.setItem("library_jwt_token", data.token);
      localStorage.setItem("library_user_data", JSON.stringify(authState.user));

      onLoginSuccess(authState);
      onClose();
    } catch (err: any) {
      setErrorMsg(err.message);
    } finally {
      setLoading(false);
    }
  };

  const fillPreset = (presetRole: Role) => {
    if (presetRole === Role.ADMIN) {
      setEmail("admin@library.com");
      setPassword("admin123");
    } else {
      setEmail("john@library.com");
      setPassword("user123");
    }
    setIsRegister(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black bg-opacity-50">
      <div className="bg-surface rounded-lg w-full max-w-md overflow-hidden shadow-2xl">
        {/* Header */}
        <div className="px-6 py-4 border-b border-border flex items-center justify-between">
          <div className="flex space-x-3 text-sm font-bold">
            <button
              onClick={() => { setIsRegister(false); setErrorMsg(null); }}
              className={`pb-1 border-b-2 transition-colors ${!isRegister ? "text-primary border-primary" : "text-text-light border-transparent"}`}
            >
              Sign In
            </button>
            <button
              onClick={() => { setIsRegister(true); setErrorMsg(null); }}
              className={`pb-1 border-b-2 transition-colors ${isRegister ? "text-primary border-primary" : "text-text-light border-transparent"}`}
            >
              Create Account
            </button>
          </div>
          <button onClick={onClose} className="p-1 text-text-light hover:text-text">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {errorMsg && (
            <div className="p-3 bg-danger/10 border border-danger/20 rounded-lg text-sm text-danger">
              {errorMsg}
            </div>
          )}

          {isRegister && (
            <div>
              <label className="block text-sm font-medium mb-1">Full Name *</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Alex Taylor"
                className="form-control"
              />
            </div>
          )}

          <div>
            <label className="block text-sm font-medium mb-1">Email Address *</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="e.g. member@library.com"
              className="form-control"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Password *</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="form-control"
            />
          </div>

          {isRegister && (
            <div>
              <label className="block text-sm font-medium mb-1">Account Role</label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setRole(Role.MEMBER)}
                  className={`py-2 px-3 rounded-lg text-sm font-medium border flex items-center justify-center gap-1.5 transition-all ${
                    role === Role.MEMBER
                      ? "bg-primary/20 text-primary border-primary/50"
                      : "bg-surface text-text-light border-border"
                  }`}
                >
                  <UserIcon className="w-4 h-4" /> Member
                </button>
                <button
                  type="button"
                  onClick={() => setRole(Role.ADMIN)}
                  className={`py-2 px-3 rounded-lg text-sm font-medium border flex items-center justify-center gap-1.5 transition-all ${
                    role === Role.ADMIN
                      ? "bg-warning/20 text-warning border-warning/50"
                      : "bg-surface text-text-light border-border"
                  }`}
                >
                  <Shield className="w-4 h-4" /> Admin
                </button>
              </div>
            </div>
          )}

          {/* Preset Buttons */}
          {!isRegister && (
            <div className="pt-2">
              <span className="text-xs font-medium text-text-lighter uppercase tracking-wider block mb-2">
                Quick Demo Credentials:
              </span>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => fillPreset(Role.ADMIN)}
                  className="flex-1 py-2 bg-surface hover:bg-surface-hover text-warning border border-border rounded-lg text-xs font-mono text-center transition-colors"
                >
                  Admin Credentials
                </button>
                <button
                  type="button"
                  onClick={() => fillPreset(Role.MEMBER)}
                  className="flex-1 py-2 bg-surface hover:bg-surface-hover text-primary border border-border rounded-lg text-xs font-mono text-center transition-colors"
                >
                  Member Credentials
                </button>
              </div>
            </div>
          )}

          <div className="pt-4 border-t border-border">
            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 bg-primary hover:bg-primary-hover text-white rounded-lg text-sm font-bold transition-all flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {loading ? (
                "Authenticating..."
              ) : isRegister ? (
                <>
                  <UserPlus className="w-4 h-4" /> Register New User
                </>
              ) : (
                <>
                  <LogIn className="w-4 h-4" /> Sign In with JWT
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};