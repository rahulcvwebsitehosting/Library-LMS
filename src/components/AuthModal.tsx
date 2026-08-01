import React, { useState } from "react";
import { X, User as UserIcon } from "lucide-react";
import { AuthState } from "../types";

interface AuthModalProps { isOpen: boolean; onClose: () => void; onLoginSuccess: (authData: AuthState) => void; }

// Hardcoded demo users (no backend registration)
const DEMO_USERS = [
  { email: "admin@library.com", password: "admin123", name: "Admin User", role: "ADMIN" },
  { email: "john@library.com", password: "user123", name: "John Member", role: "MEMBER" },
];

export const AuthModal: React.FC<AuthModalProps> = ({ isOpen, onClose, onLoginSuccess }) => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setLoading(true);
    try {
      // Try real backend first
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password })
      });
      if (res.ok) {
        const data = await res.json();
        const authState: AuthState = {
          token: data.token,
          user: { id: data.id, name: data.name, email: data.email, role: data.role, isActive: true }
        };
        localStorage.setItem("library_jwt_token", data.token);
        localStorage.setItem("library_user_data", JSON.stringify(authState.user));
        onLoginSuccess(authState);
        onClose();
      } else {
        // Fallback to demo users (no backend)
        const demo = DEMO_USERS.find(u => u.email === email && u.password === password);
        if (demo) {
          const authState: AuthState = {
            token: "demo-" + Date.now(),
            user: {
              id: demo.role === "ADMIN" ? 1 : 2,
              name: demo.name,
              email: demo.email,
              role: demo.role as any,
              isActive: true
            }
          };
          localStorage.setItem("library_jwt_token", authState.token);
          localStorage.setItem("library_user_data", JSON.stringify(authState.user));
          onLoginSuccess(authState);
          onClose();
        } else {
          setErrorMsg("Invalid email or password.");
        }
      }
    } catch (err: any) {
      // Network error — try demo
      const demo = DEMO_USERS.find(u => u.email === email && u.password === password);
      if (demo) {
        const authState: AuthState = {
          token: "demo-" + Date.now(),
          user: {
            id: demo.role === "ADMIN" ? 1 : 2,
            name: demo.name,
            email: demo.email,
            role: demo.role as any,
            isActive: true
          }
        };
        localStorage.setItem("library_jwt_token", authState.token);
        localStorage.setItem("library_user_data", JSON.stringify(authState.user));
        onLoginSuccess(authState);
        onClose();
      } else {
        setErrorMsg("Invalid email or password.");
      }
    } finally {
      setLoading(false);
    }
  };

  const fillPreset = (demoEmail: string, demoPassword: string) => {
    setEmail(demoEmail);
    setPassword(demoPassword);
  };

  return (
    <div className="modal-backdrop">
      <div className="modal-panel max-w-md animate-slide-up">
        <div className="modal-header">
          <h2 style={{ fontFamily: "var(--font-heading)" }}>Sign In</h2>
          <button onClick={onClose} className="p-1.5 text-[var(--text-secondary)] hover:text-[var(--text)] transition-colors duration-500">
            <X className="w-4 h-4" strokeWidth={1.5} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="modal-body space-y-5">
          {errorMsg && (
            <div className="p-4 text-sm border" style={{ fontFamily: "var(--font-body)", color: "var(--color-danger)", borderColor: "rgba(192,57,43,0.2)", background: "rgba(192,57,43,0.04)" }}>
              {errorMsg}
            </div>
          )}

          <div>
            <label className="block text-[10px] font-medium mb-2 text-[var(--text-secondary)] uppercase tracking-[0.2em]" style={{ fontFamily: "var(--font-body)" }}>
              Email
            </label>
            <input type="email" required value={email} onChange={e => setEmail(e.target.value)} placeholder="member@library.com" className="input-field" />
          </div>

          <div>
            <label className="block text-[10px] font-medium mb-2 text-[var(--text-secondary)] uppercase tracking-[0.2em]" style={{ fontFamily: "var(--font-body)" }}>
              Password
            </label>
            <input type="password" required value={password} onChange={e => setPassword(e.target.value)} placeholder="Your password" className="input-field" />
          </div>

          <div>
            <span className="text-[10px] font-medium text-[var(--text-tertiary)] block mb-3 uppercase tracking-[0.2em]" style={{ fontFamily: "var(--font-body)" }}>
              Demo credentials
            </span>
            <div className="flex gap-2">
              <button type="button" onClick={() => fillPreset("admin@library.com", "admin123")}
                className="flex-1 py-2.5 text-xs tracking-[0.08em] font-medium border border-[var(--border)] text-[var(--text-secondary)] hover:text-[var(--text)] hover:border-[var(--text)] transition-all duration-500" style={{ fontFamily: "var(--font-body)" }}>
                admin@library.com
              </button>
              <button type="button" onClick={() => fillPreset("john@library.com", "user123")}
                className="flex-1 py-2.5 text-xs tracking-[0.08em] font-medium border border-[var(--border)] text-[var(--text-secondary)] hover:text-[var(--text)] hover:border-[var(--text)] transition-all duration-500" style={{ fontFamily: "var(--font-body)" }}>
                john@library.com
              </button>
            </div>
          </div>

          <button type="submit" disabled={loading} className="btn btn-primary w-full" style={{ height: "3rem" }}>
            <span className="flex items-center justify-center gap-2">
              <UserIcon className="w-3.5 h-3.5" strokeWidth={1.5} />
              {loading ? "Signing In..." : "Sign In"}
            </span>
          </button>
        </form>
      </div>
    </div>
  );
};
