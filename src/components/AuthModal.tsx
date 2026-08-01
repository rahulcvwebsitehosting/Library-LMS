import React, { useState } from "react";
import { X, User as UserIcon } from "lucide-react";
import { Role, AuthState } from "../types";

interface AuthModalProps { isOpen: boolean; onClose: () => void; onLoginSuccess: (authData: AuthState) => void; }

export const AuthModal: React.FC<AuthModalProps> = ({ isOpen, onClose, onLoginSuccess }) => {
  const [isRegister, setIsRegister] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<Role>(Role.MEMBER);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault(); setErrorMsg(null); setLoading(true);
    const endpoint = isRegister ? "/api/auth/register" : "/api/auth/login";
    const payload = isRegister ? { name, email, password, role } : { email, password };
    try {
      const res = await fetch(endpoint, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Authentication failed");
      const authState: AuthState = { token: data.token, user: { id: data.id, name: data.name, email: data.email, role: data.role, isActive: true } };
      localStorage.setItem("library_jwt_token", data.token); localStorage.setItem("library_user_data", JSON.stringify(authState.user));
      onLoginSuccess(authState); onClose();
    } catch (err: any) { setErrorMsg(err.message); }
    finally { setLoading(false); }
  };

  const fillPreset = (r: Role) => {
    setEmail(r === Role.ADMIN ? "admin@library.com" : "john@library.com");
    setPassword(r === Role.ADMIN ? "admin123" : "user123");
    setIsRegister(false);
  };

  return (
    <div className="modal-backdrop">
      <div className="modal-panel max-w-md animate-slide-up">
        <div className="modal-header">
          <div className="flex gap-6">
            <button onClick={() => { setIsRegister(false); setErrorMsg(null); }}
              className={`tab-btn ${!isRegister ? "active" : "inactive"}`}>
              Sign In
            </button>
            <button onClick={() => { setIsRegister(true); setErrorMsg(null); }}
              className={`tab-btn ${isRegister ? "active" : "inactive"}`}>
              Register
            </button>
          </div>
          <button onClick={onClose} className="p-1.5 text-[var(--text-secondary)] hover:text-[var(--text)] transition-colors duration-500">
            <X className="w-4 h-4" strokeWidth={1.5} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="modal-body space-y-5">
          {errorMsg && (
            <div className="p-4 text-sm text-[var(--color-danger)] border border-[var(--color-danger)]/20" style={{ fontFamily: "var(--font-body)", background: "rgba(192,57,43,0.04)" }}>
              {errorMsg}
            </div>
          )}

          {isRegister && (
            <div>
              <label className="block text-[10px] font-medium mb-2 text-[var(--text-secondary)] uppercase tracking-[0.2em]" style={{ fontFamily: "var(--font-body)" }}>
                Full Name
              </label>
              <input type="text" required value={name} onChange={e => setName(e.target.value)} placeholder="Your name" className="input-field" />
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

          {isRegister && (
            <div>
              <label className="block text-[10px] font-medium mb-3 text-[var(--text-secondary)] uppercase tracking-[0.2em]" style={{ fontFamily: "var(--font-body)" }}>
                Account Type
              </label>
              <div className="grid grid-cols-2 gap-3">
                <button type="button" onClick={() => setRole(Role.MEMBER)}
                  className={`py-3 text-xs tracking-[0.15em] uppercase font-medium transition-all duration-500 border
                    ${role === Role.MEMBER
                      ? "border-[var(--text)] text-[var(--text)] bg-[var(--bg-secondary)]"
                      : "border-[var(--border)] text-[var(--text-secondary)] hover:border-[var(--text)] hover:text-[var(--text)]"}`}
                  style={{ fontFamily: "var(--font-body)" }}>
                  <UserIcon className="w-3.5 h-3.5 inline mr-1.5" strokeWidth={1.5} />
                  Member
                </button>
                <button type="button" onClick={() => setRole(Role.ADMIN)}
                  className={`py-3 text-xs tracking-[0.15em] uppercase font-medium transition-all duration-500 border
                    ${role === Role.ADMIN
                      ? "border-[var(--accent)] text-[var(--accent)]"
                      : "border-[var(--border)] text-[var(--text-secondary)] hover:border-[var(--accent)] hover:text-[var(--accent)]"}`}
                  style={{ fontFamily: "var(--font-body)" }}>
                  Admin
                </button>
              </div>
            </div>
          )}

          {!isRegister && (
            <div>
              <span className="text-[10px] font-medium text-[var(--text-tertiary)] block mb-3 uppercase tracking-[0.2em]" style={{ fontFamily: "var(--font-body)" }}>
                Demo credentials
              </span>
              <div className="flex gap-2">
                <button type="button" onClick={() => fillPreset(Role.ADMIN)}
                  className="flex-1 py-2.5 text-xs tracking-[0.08em] font-medium border border-[var(--border)] text-[var(--text-secondary)] hover:text-[var(--text)] hover:border-[var(--text)] transition-all duration-500" style={{ fontFamily: "var(--font-body)" }}>
                  admin@library.com
                </button>
                <button type="button" onClick={() => fillPreset(Role.MEMBER)}
                  className="flex-1 py-2.5 text-xs tracking-[0.08em] font-medium border border-[var(--border)] text-[var(--text-secondary)] hover:text-[var(--text)] hover:border-[var(--text)] transition-all duration-500" style={{ fontFamily: "var(--font-body)" }}>
                  john@library.com
                </button>
              </div>
            </div>
          )}

          <button type="submit" disabled={loading} className="btn btn-primary w-full" style={{ height: "3rem" }}>
            <span className="flex items-center justify-center gap-2">
              {isRegister ? "Create Account" : "Sign In"}
            </span>
          </button>
        </form>
      </div>
    </div>
  );
};
