import React, { useState, useEffect } from "react";
import { X, Save } from "lucide-react";
import { AuthState, Role } from "../types";

interface UserProfileModalProps { isOpen: boolean; onClose: () => void; auth: AuthState; onUpdateUser: (userData: Partial<User>) => Promise<void>; }
interface User { id: number; name: string; email: string; role: Role; isActive: boolean; createdAt?: string; }

export const UserProfileModal: React.FC<UserProfileModalProps> = ({ isOpen, onClose, auth, onUpdateUser }) => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  useEffect(() => { if (auth.user && isOpen) { setName(auth.user.name); setEmail(auth.user.email); setErrorMsg(null); setSuccessMsg(null); } }, [auth.user, isOpen]);
  if (!isOpen || !auth.user) return null;

  const handleSubmit = async (e: React.FormEvent) => { e.preventDefault(); setErrorMsg(null); setSuccessMsg(null); setLoading(true);
    try { await onUpdateUser({ id: auth.user!.id, name, email }); setSuccessMsg("Profile updated"); setTimeout(onClose, 1500); }
    catch (err: any) { setErrorMsg(err.message); } finally { setLoading(false); } };

  return (
    <div className="modal-backdrop">
      <div className="modal-panel animate-slide-up">
        <div className="modal-header">
          <h2>My Profile</h2>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-[var(--bg-tertiary)] text-[var(--text-secondary)] transition-colors"><X className="w-5 h-5" /></button>
        </div>
        <form onSubmit={handleSubmit} className="modal-body space-y-5">
          {errorMsg && <div className="p-3 rounded-lg text-sm font-medium text-red-700 bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-800">{errorMsg}</div>}
          {successMsg && <div className="p-3 rounded-lg text-sm font-medium text-emerald-700 bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-800">{successMsg}</div>}

          <div className="flex items-center gap-4 p-5 rounded-xl bg-gradient-to-br from-[var(--bg-secondary)] to-[var(--bg)] border border-[var(--border)]">
            <div className="avatar w-16 h-16 text-xl">{auth.user.name.charAt(0).toUpperCase()}</div>
            <div>
              <p className="font-bold text-[var(--text)]">{auth.user.name}</p>
              <p className="text-sm text-[var(--text-secondary)]">{auth.user.email}</p>
              <span className="badge mt-1.5" style={{background: auth.user.role === Role.ADMIN ? "rgba(245,158,11,0.12)" : "rgba(99,102,241,0.1)", color: auth.user.role === Role.ADMIN ? "var(--color-warning)" : "var(--color-primary)"}}>{auth.user.role}</span>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1.5 text-[var(--text-secondary)] uppercase tracking-wider">Name</label>
            <input type="text" value={name} onChange={e => setName(e.target.value)} className="input-field" />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1.5 text-[var(--text-secondary)] uppercase tracking-wider">Email</label>
            <input type="email" value={email} onChange={e => setEmail(e.target.value)} className="input-field" />
          </div>

          <div className="modal-footer">
            <button type="button" onClick={onClose} className="btn btn-ghost">Cancel</button>
            <button type="submit" disabled={loading} className="btn btn-primary">
              <Save className="w-4 h-4" />{loading ? "Saving..." : "Update Profile"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
