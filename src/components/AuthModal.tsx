import React, { useState } from "react";
import { X, LogIn, UserPlus, Shield, User as UserIcon } from "lucide-react";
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
          <div className="flex gap-4 text-sm font-semibold">
            <button onClick={() => { setIsRegister(false); setErrorMsg(null); }}
              className={`tab-btn ${!isRegister ? "active" : "inactive"}`}>Sign In</button>
            <button onClick={() => { setIsRegister(true); setErrorMsg(null); }}
              className={`tab-btn ${isRegister ? "active" : "inactive"}`}>Register</button>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-[var(--bg-tertiary)] text-[var(--text-secondary)] transition-colors"><X className="w-5 h-5" /></button>
        </div>

        <form onSubmit={handleSubmit} className="modal-body space-y-4">
          {errorMsg && <div className="p-3 rounded-lg text-sm font-medium text-red-700 bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-800">{errorMsg}</div>}

          {isRegister && (
            <div>
              <label className="block text-xs font-semibold mb-1.5 text-[var(--text-secondary)] uppercase tracking-wider">Full Name</label>
              <input type="text" required value={name} onChange={e => setName(e.target.value)} placeholder="Alex Taylor" className="input-field" />
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold mb-1.5 text-[var(--text-secondary)] uppercase tracking-wider">Email</label>
            <input type="email" required value={email} onChange={e => setEmail(e.target.value)} placeholder="member@library.com" className="input-field" />
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1.5 text-[var(--text-secondary)] uppercase tracking-wider">Password</label>
            <input type="password" required value={password} onChange={e => setPassword(e.target.value)} placeholder="••••••••" className="input-field" />
          </div>

          {isRegister && (
            <div>
              <label className="block text-xs font-semibold mb-1.5 text-[var(--text-secondary)] uppercase tracking-wider">Role</label>
              <div className="grid grid-cols-2 gap-2">
                <button type="button" onClick={() => setRole(Role.MEMBER)}
                  className={`py-2.5 rounded-lg text-sm font-semibold border-2 flex items-center justify-center gap-1.5 transition-all duration-200
                    ${role === Role.MEMBER ? "bg-indigo-50 dark:bg-indigo-950/20 text-indigo-600 border-indigo-300 dark:border-indigo-700" : "text-[var(--text-secondary)] border-[var(--border)] hover:border-[var(--text-tertiary)]"}`}>
                  <UserIcon className="w-4 h-4" />Member</button>
                <button type="button" onClick={() => setRole(Role.ADMIN)}
                  className={`py-2.5 rounded-lg text-sm font-semibold border-2 flex items-center justify-center gap-1.5 transition-all duration-200
                    ${role === Role.ADMIN ? "bg-amber-50 dark:bg-amber-950/20 text-amber-600 border-amber-300 dark:border-amber-700" : "text-[var(--text-secondary)] border-[var(--border)] hover:border-[var(--text-tertiary)]"}`}>
                  <Shield className="w-4 h-4" />Admin</button>
              </div>
            </div>
          )}

          {!isRegister && (
            <div>
              <span className="text-xs font-semibold text-[var(--text-tertiary)] block mb-2 uppercase tracking-wider">Demo credentials</span>
              <div className="flex gap-2">
                <button type="button" onClick={() => fillPreset(Role.ADMIN)}
                  className="flex-1 py-2.5 rounded-lg border border-[var(--border)] text-xs font-mono font-medium bg-[var(--bg-secondary)] hover:bg-[var(--bg-tertiary)] hover:border-[var(--text-tertiary)] transition-all duration-200">
                  admin@library.com</button>
                <button type="button" onClick={() => fillPreset(Role.MEMBER)}
                  className="flex-1 py-2.5 rounded-lg border border-[var(--border)] text-xs font-mono font-medium bg-[var(--bg-secondary)] hover:bg-[var(--bg-tertiary)] hover:border-[var(--text-tertiary)] transition-all duration-200">
                  john@library.com</button>
              </div>
            </div>
          )}

          <button type="submit" disabled={loading} className="btn btn-primary w-full py-2.5 mt-2">
            {loading ? "Processing..." : isRegister ? <><UserPlus className="w-4 h-4" />Create Account</> : <><LogIn className="w-4 h-4" />Sign In</>}
          </button>
        </form>
      </div>
    </div>
  );
};
