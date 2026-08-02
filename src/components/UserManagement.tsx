import React, { useState, useEffect, useCallback } from "react";
import { Search, X, CheckCircle, Edit3, XCircle, Shield, User as UserIcon } from "lucide-react";
import { User, Role, AuthState } from "../types";

interface UserManagementProps { auth: AuthState; refreshTrigger: number; }

// Sample users so the page works without a backend
const SAMPLE_USERS: User[] = [
  { id: 1, name: "Admin User", email: "admin@library.com", role: Role.ADMIN, isActive: true, createdAt: "2026-01-05T10:00:00Z" },
  { id: 2, name: "John Member", email: "john@library.com", role: Role.MEMBER, isActive: true, createdAt: "2026-02-11T10:00:00Z" },
  { id: 3, name: "Sara Wilson", email: "sara@library.com", role: Role.MEMBER, isActive: true, createdAt: "2026-03-02T10:00:00Z" },
  { id: 4, name: "David Chen", email: "david@library.com", role: Role.MEMBER, isActive: false, createdAt: "2026-04-18T10:00:00Z" }
];

export const UserManagement: React.FC<UserManagementProps> = ({ auth, refreshTrigger }) => {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [editName, setEditName] = useState("");
  const [editEmail, setEditEmail] = useState("");
  const [editRole, setEditRole] = useState<Role>(Role.MEMBER);
  const [savingUser, setSavingUser] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const fetchUsers = useCallback(async () => {
    if (!auth.token) return; setLoading(true);
    try { const res = await fetch("/api/users", { headers: { Authorization: `Bearer ${auth.token}` } }); if (!res.ok) throw new Error("Failed"); const data = await res.json(); setUsers(data || []); }
    catch (err) { console.error(err); setUsers(SAMPLE_USERS); } finally { setLoading(false); }
  }, [auth.token, refreshTrigger]);
  useEffect(() => { fetchUsers(); }, [fetchUsers]);

  const handleToggleActive = async (user: User) => {
    const action = user.isActive ? "deactivate" : "activate";
    if (!confirm(`${action} ${user.name}?`)) return;
    try {
      const res = await fetch(`/api/users/${user.id}`, { method: "PUT", headers: { "Content-Type": "application/json", Authorization: `Bearer ${auth.token}` }, body: JSON.stringify({ isActive: !user.isActive }) });
      if (!res.ok) { const data = await res.json(); throw new Error(data.message); }
      await fetchUsers();
    } catch (err: any) { alert(err.message); }
  };

  const handleEditUser = (user: User) => { setEditingUser(user); setEditName(user.name); setEditEmail(user.email); setEditRole(user.role); setErrorMsg(null); };
  const handleSaveUser = async () => {
    if (!editingUser) return; setSavingUser(true); setErrorMsg(null);
    try { const res = await fetch(`/api/users/${editingUser.id}`, { method: "PUT", headers: { "Content-Type": "application/json", Authorization: `Bearer ${auth.token}` }, body: JSON.stringify({ name: editName, email: editEmail, role: editRole }) }); const data = await res.json(); if (!res.ok) throw new Error(data.message || "Failed"); setEditingUser(null); await fetchUsers(); }
    catch (err: any) { setErrorMsg(err.message); } finally { setSavingUser(false); }
  };

  const filteredUsers = users.filter(u => u.name.toLowerCase().includes(search.toLowerCase()) || u.email.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="space-y-10 animate-fade-in">

      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6">
        <div>
          <h1 className="page-title">Users</h1>
          <p className="page-subtitle">Registered administrators and members</p>
        </div>
        <div className="relative w-full sm:w-72">
          <Search className="absolute left-0 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-tertiary)] pointer-events-none" strokeWidth={1.5} />
          <input type="text" placeholder="Search users..." value={search} onChange={e => setSearch(e.target.value)} className="input-field pl-7" style={{ borderBottom: "1px solid var(--border-strong)" }} />
        </div>
      </div>

      <div className="card overflow-hidden" style={{ padding: 0 }}>
        <div className="overflow-x-auto">
          <table className="data-table">
            <thead>
              <tr><th>ID</th><th>Name</th><th>Email</th><th>Role</th><th>Status</th><th>Registered</th><th className="text-right">Actions</th></tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={7} className="text-center text-[var(--text-secondary)] py-12 text-sm" style={{ fontFamily: "var(--font-body)" }}>Loading...</td></tr>
              ) : filteredUsers.length === 0 ? (
                <tr><td colSpan={7} className="text-center text-[var(--text-secondary)] py-12 text-sm" style={{ fontFamily: "var(--font-body)" }}>No users found</td></tr>
              ) : filteredUsers.map(user => (
                <tr key={user.id}>
                  <td className="text-xs text-[var(--text-tertiary)] tracking-wider" style={{ fontFamily: "var(--font-body)" }}>#{user.id}</td>
                  <td className="text-sm font-medium" style={{ fontFamily: "var(--font-body)" }}>{user.name}</td>
                  <td className="text-xs tracking-wider text-[var(--text-secondary)]" style={{ fontFamily: "var(--font-body)" }}>{user.email}</td>
                  <td>
                    <span className="badge" style={{
                      background: user.role === Role.ADMIN ? "rgba(212,175,55,0.08)" : "rgba(26,26,26,0.06)",
                      color: user.role === Role.ADMIN ? "var(--color-warning)" : "var(--text-secondary)"
                    }}>
                      {user.role === Role.ADMIN ? <><Shield className="w-2.5 h-2.5" strokeWidth={1.5} /> Admin</> : <><UserIcon className="w-2.5 h-2.5" strokeWidth={1.5} /> Member</>}
                    </span>
                  </td>
                  <td>
                    <span className="badge" style={{
                      background: user.isActive ? "rgba(45,106,79,0.08)" : "rgba(192,57,43,0.08)",
                      color: user.isActive ? "var(--color-success)" : "var(--color-danger)"
                    }}>
                      {user.isActive ? "Active" : "Deactivated"}
                    </span>
                  </td>
                  <td className="text-xs text-[var(--text-secondary)] tracking-[0.04em]" style={{ fontFamily: "var(--font-body)" }}>
                    {user.createdAt ? new Date(user.createdAt).toLocaleDateString() : "—"}
                  </td>
                  <td className="text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      <button onClick={() => handleEditUser(user)} className="p-2 border border-[var(--border)] text-[var(--text-tertiary)] hover:text-[var(--text)] hover:border-[var(--text-secondary)] transition-all duration-500" title="Edit user">
                        <Edit3 className="w-3 h-3" strokeWidth={1.5} />
                      </button>
                      <button onClick={() => handleToggleActive(user)}
                        className={`p-2 border transition-all duration-500 ${user.isActive ? "border-[var(--border)] text-[var(--text-tertiary)] hover:text-[var(--color-danger)] hover:border-[var(--color-danger)]" : "border-[var(--border)] text-[var(--text-tertiary)] hover:text-[var(--color-success)] hover:border-[var(--color-success)]"}`}
                        title={user.isActive ? "Deactivate" : "Activate"}>
                        {user.isActive ? <XCircle className="w-3 h-3" strokeWidth={1.5} /> : <CheckCircle className="w-3 h-3" strokeWidth={1.5} />}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {editingUser && (
        <div className="modal-backdrop">
          <div className="modal-panel animate-slide-up">
            <div className="modal-header">
              <h2>Edit User #{editingUser.id}</h2>
              <button onClick={() => setEditingUser(null)} className="p-1.5 text-[var(--text-secondary)] hover:text-[var(--text)] transition-colors duration-500">
                <X className="w-4 h-4" strokeWidth={1.5} />
              </button>
            </div>
            <div className="modal-body space-y-5">
              {errorMsg && (
                <div className="p-4 text-sm text-[var(--color-danger)] border border-[var(--color-danger)]/20" style={{ fontFamily: "var(--font-body)", background: "rgba(192,57,43,0.04)" }}>{errorMsg}</div>
              )}
              <div>
                <label className="block text-[10px] font-medium mb-2 text-[var(--text-secondary)] uppercase tracking-[0.2em]" style={{ fontFamily: "var(--font-body)" }}>Name</label>
                <input type="text" value={editName} onChange={e => setEditName(e.target.value)} className="input-field" />
              </div>
              <div>
                <label className="block text-[10px] font-medium mb-2 text-[var(--text-secondary)] uppercase tracking-[0.2em]" style={{ fontFamily: "var(--font-body)" }}>Email</label>
                <input type="email" value={editEmail} onChange={e => setEditEmail(e.target.value)} className="input-field" />
              </div>
              <div>
                <label className="block text-[10px] font-medium mb-2 text-[var(--text-secondary)] uppercase tracking-[0.2em]" style={{ fontFamily: "var(--font-body)" }}>Role</label>
                <select value={editRole} onChange={e => setEditRole(e.target.value as Role)} className="select-field">
                  <option value={Role.MEMBER}>MEMBER</option>
                  <option value={Role.ADMIN}>ADMIN</option>
                </select>
              </div>
              <div className="modal-footer">
                <button onClick={() => setEditingUser(null)} className="btn btn-ghost"><span>Cancel</span></button>
                <button onClick={handleSaveUser} disabled={savingUser} className="btn btn-primary"><span>{savingUser ? "Saving..." : "Save Changes"}</span></button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
