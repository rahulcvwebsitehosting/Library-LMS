import React, { useState, useEffect, useCallback } from "react";
import { Users, Shield, User as UserIcon, Calendar, Search, XCircle, CheckCircle, Edit3 } from "lucide-react";
import { User, Role, AuthState } from "../types";

interface UserManagementProps {
  auth: AuthState;
  refreshTrigger: number;
}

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
    if (!auth.token) return;
    setLoading(true);
    try {
      const res = await fetch("/api/users", {
        headers: { Authorization: `Bearer ${auth.token}` }
      });
      if (!res.ok) throw new Error("Failed to fetch users");
      const data = await res.json();
      setUsers(data || []);
    } catch (err: any) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [auth.token, refreshTrigger]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const handleToggleActive = async (user: User) => {
    const action = user.isActive ? "deactivate" : "activate";
    if (!confirm(`Are you sure you want to ${action} ${user.name}?`)) return;

    try {
      if (user.isActive) {
        const res = await fetch(`/api/users/${user.id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json", Authorization: `Bearer ${auth.token}` },
          body: JSON.stringify({ isActive: false })
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.message || "Failed to deactivate user");
      } else {
        const res = await fetch(`/api/users/${user.id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json", Authorization: `Bearer ${auth.token}` },
          body: JSON.stringify({ isActive: true })
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.message || "Failed to activate user");
      }
      await fetchUsers();
    } catch (err: any) {
      alert(err.message || "Operation failed");
    }
  };

  const handleEditUser = (user: User) => {
    setEditingUser(user);
    setEditName(user.name);
    setEditEmail(user.email);
    setEditRole(user.role);
    setErrorMsg(null);
  };

  const handleSaveUser = async () => {
    if (!editingUser) return;
    setSavingUser(true);
    setErrorMsg(null);
    try {
      const res = await fetch(`/api/users/${editingUser.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${auth.token}` },
        body: JSON.stringify({ name: editName, email: editEmail, role: editRole })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to update user");
      setEditingUser(null);
      await fetchUsers();
    } catch (err: any) {
      setErrorMsg(err.message || "Failed to update user");
    } finally {
      setSavingUser(false);
    }
  };

  const filteredUsers = users.filter(u =>
    u.name.toLowerCase().includes(search.toLowerCase()) ||
    u.email.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="card">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold flex items-center gap-2">
              <Users className="w-6 h-6 text-warning" />
              User Directory
            </h1>
            <p className="text-sm text-text-light mt-1">
              Registered administrators and library members.
            </p>
          </div>
          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 absolute left-3.5 top-2.5 text-text-lighter" />
            <input
              type="text"
              placeholder="Search users..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="form-control pl-10"
            />
          </div>
        </div>
      </div>

      {/* Users Table */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="table">
            <thead>
              <tr>
                <th>User ID</th>
                <th>Full Name</th>
                <th>Email Address</th>
                <th>Role</th>
                <th>Status</th>
                <th>Registered</th>
                <th className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-text-light">
                    Loading users list...
                  </td>
                </tr>
              ) : filteredUsers.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-text-light">
                    No users found matching query.
                  </td>
                </tr>
              ) : (
                filteredUsers.map((user) => (
                  <tr key={user.id}>
                    <td className="py-3.5 px-4 font-mono text-xs text-text-lighter">#{user.id}</td>
                    <td className="py-3.5 px-4 font-semibold">{user.name}</td>
                    <td className="py-3.5 px-4 font-mono text-xs">{user.email}</td>
                    <td className="py-3.5 px-4">
                      <span className={`badge ${user.role === Role.ADMIN ? 'badge-warning' : 'badge-primary'} text-xs flex items-center gap-1 w-fit`}>
                        {user.role === Role.ADMIN ? <Shield className="w-3 h-3" /> : <UserIcon className="w-3 h-3" />}
                        {user.role}
                      </span>
                    </td>
                    <td className="py-3.5 px-4">
                      <span className={`badge ${user.isActive ? 'badge-secondary' : 'badge-danger'} text-xs`}>
                        {user.isActive ? "Active" : "Deactivated"}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 font-mono text-xs text-text-light">
                      <div className="flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5" />
                        {user.createdAt ? new Date(user.createdAt).toLocaleDateString() : "Seed Date"}
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => handleEditUser(user)}
                          className="p-1.5 bg-surface hover:bg-surface-hover rounded-lg transition-colors border border-border"
                          title="Edit"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleToggleActive(user)}
                          className={`p-1.5 rounded-lg transition-colors border ${user.isActive ? 'bg-danger/20 hover:bg-danger/30 text-danger border-danger/30' : 'bg-secondary/20 hover:bg-secondary/30 text-secondary border-secondary/30'}`}
                          title={user.isActive ? "Deactivate" : "Activate"}
                        >
                          {user.isActive ? <XCircle className="w-3.5 h-3.5" /> : <CheckCircle className="w-3.5 h-3.5" />}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Edit User Modal */}
      {editingUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black bg-opacity-50">
          <div className="bg-surface rounded-lg w-full max-w-md overflow-hidden shadow-2xl">
            <div className="px-6 py-4 border-b border-border flex items-center justify-between">
              <h3 className="text-lg font-bold">Edit User #{editingUser.id}</h3>
              <button onClick={() => setEditingUser(null)} className="p-1 text-text-light hover:text-text">
                <XCircle className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              {errorMsg && (
                <div className="p-3 bg-danger/10 border border-danger/20 rounded-lg text-sm text-danger">
                  {errorMsg}
                </div>
              )}
              <div>
                <label className="block text-sm font-medium mb-1">Full Name</label>
                <input type="text" value={editName} onChange={(e) => setEditName(e.target.value)} className="form-control" />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Email</label>
                <input type="email" value={editEmail} onChange={(e) => setEditEmail(e.target.value)} className="form-control" />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Role</label>
                <select value={editRole} onChange={(e) => setEditRole(e.target.value as Role)} className="form-control form-select">
                  <option value={Role.MEMBER}>MEMBER</option>
                  <option value={Role.ADMIN}>ADMIN</option>
                </select>
              </div>
              <div className="pt-4 flex items-center justify-end gap-3 border-t border-border">
                <button onClick={() => setEditingUser(null)} className="px-4 py-2 bg-surface hover:bg-surface-hover rounded-lg text-sm">
                  Cancel
                </button>
                <button onClick={handleSaveUser} disabled={savingUser} className="btn btn-primary text-sm">
                  {savingUser ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};