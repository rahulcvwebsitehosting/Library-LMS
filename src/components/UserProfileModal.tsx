import React, { useState, useEffect } from "react";
import { X } from "lucide-react";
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
    try { await onUpdateUser({ id: auth.user!.id, name, email }); setSuccessMsg("Profile updated"); setTimeout(onClose, 1800); }
    catch (err: any) { setErrorMsg(err.message); } finally { setLoading(false); } };

  return (
    <div className="modal-backdrop">
      <div className="modal-panel animate-slide-up">
        <div className="modal-header">
          <h2>My Profile</h2>
          <button onClick={onClose} className="p-1.5 text-[var(--text-secondary)] hover:text-[var(--text)] transition-colors duration-500">
            <X className="w-4 h-4" strokeWidth={1.5} />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="modal-body space-y-6">
          {errorMsg && (
            <div className="p-4 text-sm text-[var(--color-danger)] border border-[var(--color-danger)]/20" style={{ fontFamily: "var(--font-body)", background: "rgba(192,57,43,0.04)" }}>{errorMsg}</div>
          )}
          {successMsg && (
            <div className="p-4 text-sm border" style={{ fontFamily: "var(--font-body)", color: "var(--color-success)", borderColor: "rgba(45,106,79,0.2)", background: "rgba(45,106,79,0.04)" }}>{successMsg}</div>
          )}

          <div className="p-5 border border-[var(--border)]" style={{ background: "var(--bg-secondary)" }}>
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 flex items-center justify-center bg-[var(--bg-inverse)] text-[var(--text-inverse)] text-lg font-medium tracking-wider" style={{ fontFamily: "var(--font-body)" }}>
                {auth.user.name.charAt(0).toUpperCase()}
              </div>
              <div>
                <p className="text-sm font-medium text-[var(--text)]" style={{ fontFamily: "var(--font-body)" }}>{auth.user.name}</p>
                <p className="text-xs text-[var(--text-secondary)] tracking-[0.04em]" style={{ fontFamily: "var(--font-body)" }}>{auth.user.email}</p>
                <span className="badge mt-1.5" style={{
                  background: auth.user.role === Role.ADMIN ? "rgba(212,175,55,0.08)" : "rgba(26,26,26,0.06)",
                  color: auth.user.role === Role.ADMIN ? "var(--color-warning)" : "var(--text-secondary)"
                }}>
                  {auth.user.role}
                </span>
              </div>
            </div>
          </div>

          <div>
            <label className="block text-[10px] font-medium mb-2 text-[var(--text-secondary)] uppercase tracking-[0.2em]" style={{ fontFamily: "var(--font-body)" }}>Name</label>
            <input type="text" value={name} onChange={e => setName(e.target.value)} className="input-field" />
          </div>
          <div>
            <label className="block text-[10px] font-medium mb-2 text-[var(--text-secondary)] uppercase tracking-[0.2em]" style={{ fontFamily: "var(--font-body)" }}>Email</label>
            <input type="email" value={email} onChange={e => setEmail(e.target.value)} className="input-field" />
          </div>

          <div className="modal-footer">
            <button type="button" onClick={onClose} className="btn btn-ghost"><span>Cancel</span></button>
            <button type="submit" disabled={loading} className="btn btn-primary"><span>{loading ? "Saving..." : "Update Profile"}</span></button>
          </div>
        </form>
      </div>
    </div>
  );
};
