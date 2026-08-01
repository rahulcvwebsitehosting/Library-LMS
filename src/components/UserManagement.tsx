import React, { useState, useEffect, useCallback } from "react";
import { Users, Search, X, CheckCircle, Edit2, Edit3, XCircle, Shield, User as UserIcon, Calendar } from "lucide-react";
import { User, Role, AuthState } from "../types";

interface UserManagementProps { auth: AuthState; refreshTrigger: number; }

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
    catch (err) { console.error(err); } finally { setLoading(false); }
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
    <div className="space-y-6 animate-fade-in">

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div><h1 className="page-title">Users</h1><p className="page-subtitle">Registered administrators and members</p></div>
        <div className="relative w-full sm:w-72">
          <Search className="input-icon" />
          <input type="text" placeholder="Search users..." value={search} onChange={e => setSearch(e.target.value)} className="input-field pl-9" />
        </div>
      </div>

      <div className="card overflow-hidden p-0">
        <div className="overflow-x-auto">
          <table className="data-table">
            <thead><tr><th>ID</th><th>Name</th><th>Email</th><th>Role</th><th>Status</th><th>Registered</th><th className="text-right">Actions</th></tr></thead>
            <tbody>
              {loading ? <tr><td colSpan={7} className="text-center text-[var(--text-secondary)] py-10">Loading...</td></tr>
              : filteredUsers.length === 0 ? <tr><td colSpan={7} className="text-center text-[var(--text-secondary)] py-10">No users found</td></tr>
              : filteredUsers.map(user => (
                <tr key={user.id}>
                  <td className="font-mono text-xs text-[var(--text-tertiary)]">#{user.id}</td>
                  <td className="font-semibold text-sm">{user.name}</td>
                  <td className="font-mono text-xs">{user.email}</td>
                  <td><span className="badge" style={{background: user.role === Role.ADMIN ? "rgba(245,158,11,0.1)" : "rgba(99,102,241,0.08)", color: user.role === Role.ADMIN ? "var(--color-warning)" : "var(--color-primary)"}}>{user.role === Role.ADMIN ? <><Shield className="w-3 h-3" /> Admin</> : <><UserIcon className="w-3 h-3" /> Member</>}</span></td>
                  <td><span className="badge" style={{background: user.isActive ? "rgba(16,185,129,0.1)" : "rgba(239,68,68,0.1)", color: user.isActive ? "var(--color-secondary)" : "var(--color-danger)"}}>{user.isActive ? "Active" : "Deactivated"}</span></td>
                  <td className="font-mono text-xs text-[var(--text-secondary)]">{user.createdAt ? new Date(user.createdAt).toLocaleDateString() : "—"}</td>
                  <td className="text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      <button onClick={() => handleEditUser(user)} className="p-2 rounded-lg border border-[var(--border)] hover:bg-[var(--bg-tertiary)] text-[var(--text-secondary)] transition-colors" title="Edit user">
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button onClick={() => handleToggleActive(user)}
                        className={`p-2 rounded-lg transition-colors ${user.isActive ? "hover:bg-red-50 dark:hover:bg-red-950/30 text-[var(--text-secondary)] hover:text-red-500" : "hover:bg-emerald-50 dark:hover:bg-emerald-950/30 text-[var(--text-secondary)] hover:text-emerald-500"}`}
                        style={{border: "1px solid var(--border)"}}
                        title={user.isActive ? "Deactivate" : "Activate"}>
                        {user.isActive ? <XCircle className="w-3.5 h-3.5" /> : <CheckCircle className="w-3.5 h-3.5" />}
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
              <button onClick={() => setEditingUser(null)} className="p-1.5 rounded-lg hover:bg-[var(--bg-tertiary)] text-[var(--text-secondary)] transition-colors"><X className="w-5 h-5" /></button>
            </div>
            <div className="modal-body space-y-4">
              {errorMsg && <div className="p-3 rounded-lg text-sm font-medium text-red-700 bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-800">{errorMsg}</div>}
              <div>
                <label className="block text-xs font-semibold mb-1.5 text-[var(--text-secondary)] uppercase tracking-wider">Name</label>
                <input type="text" value={editName} onChange={e => setEditName(e.target.value)} className="input-field" />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1.5 text-[var(--text-secondary)] uppercase tracking-wider">Email</label>
                <input type="email" value={editEmail} onChange={e => setEditEmail(e.target.value)} className="input-field" />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1.5 text-[var(--text-secondary)] uppercase tracking-wider">Role</label>
                <select value={editRole} onChange={e => setEditRole(e.target.value as Role)} className="select-field">
                  <option value={Role.MEMBER}>MEMBER</option>
                  <option value={Role.ADMIN}>ADMIN</option>
                </select>
              </div>
              <div className="modal-footer">
                <button onClick={() => setEditingUser(null)} className="btn btn-ghost">Cancel</button>
                <button onClick={handleSaveUser} disabled={savingUser} className="btn btn-primary">{savingUser ? "Saving..." : "Save Changes"}</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
