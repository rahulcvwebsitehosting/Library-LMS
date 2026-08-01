import React, { useState, useEffect, useCallback } from "react";
import { Layers, Plus, RefreshCw, Search, Filter } from "lucide-react";
import { BorrowRecordResponse, BorrowStatus, AuthState } from "../types";

interface AdminBorrowManagementProps { auth: AuthState; onOpenIssueModal: () => void; onReturnBook: (recordId: number) => Promise<void>; refreshTrigger: number; }

export const AdminBorrowManagement: React.FC<AdminBorrowManagementProps> = ({ auth, onOpenIssueModal, onReturnBook, refreshTrigger }) => {
  const [records, setRecords] = useState<BorrowRecordResponse[]>([]);
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);
  const [returningId, setReturningId] = useState<number | null>(null);

  const fetchAllRecords = useCallback(async () => {
    if (!auth.token) return; setLoading(true);
    try { const res = await fetch("/api/borrow/all", { headers: { Authorization: `Bearer ${auth.token}` } }); if (!res.ok) throw new Error("Failed"); const data = await res.json(); setRecords(data || []); }
    catch (err) { console.error(err); } finally { setLoading(false); }
  }, [auth, refreshTrigger]);

  useEffect(() => { fetchAllRecords(); }, [fetchAllRecords]);

  const handleReturn = async (recordId: number) => { setReturningId(recordId); try { await onReturnBook(recordId); await fetchAllRecords(); } catch (err: any) { alert(err.message); } finally { setReturningId(null); } };

  const filtered = records.filter(r => {
    const matchesStatus = statusFilter === "ALL" || r.status === statusFilter;
    const q = search.toLowerCase();
    return matchesStatus && (r.userName.toLowerCase().includes(q) || r.userEmail.toLowerCase().includes(q) || r.bookTitle.toLowerCase().includes(q) || r.bookIsbn.includes(q));
  });

  const activeCount = records.filter(r => r.status === BorrowStatus.BORROWED).length;
  const overdueCount = records.filter(r => r.status === BorrowStatus.OVERDUE).length;
  const returnedCount = records.filter(r => r.status === BorrowStatus.RETURNED).length;

  return (
    <div className="space-y-6 animate-fade-in">

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div><h1 className="page-title">Borrow Management</h1><p className="page-subtitle">Issue, return, and audit all library loans</p></div>
        <div className="flex items-center gap-2">
          <button onClick={fetchAllRecords} className="btn btn-ghost text-xs"><RefreshCw className="w-3.5 h-3.5" />Sync</button>
          <button onClick={onOpenIssueModal} className="btn btn-primary text-sm"><Plus className="w-4 h-4" />Issue Book</button>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="stat-card"><div className="stat-icon" style={{background: "rgba(99,102,241,0.08)"}}><Layers className="w-5 h-5 text-indigo-500" /></div><div><p className="text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wider">Total</p><p className="text-2xl font-extrabold text-[var(--text)]">{records.length}</p></div></div>
        <div className="stat-card"><div className="stat-icon" style={{background: "rgba(245,158,11,0.08)"}}><Layers className="w-5 h-5 text-amber-500" /></div><div><p className="text-xs font-semibold text-amber-500 uppercase tracking-wider">Active</p><p className="text-2xl font-extrabold text-amber-500">{activeCount}</p></div></div>
        <div className="stat-card"><div className="stat-icon" style={{background: "rgba(239,68,68,0.08)"}}><Layers className="w-5 h-5 text-red-500" /></div><div><p className="text-xs font-semibold text-red-500 uppercase tracking-wider">Overdue</p><p className="text-2xl font-extrabold text-red-500">{overdueCount}</p></div></div>
        <div className="stat-card"><div className="stat-icon" style={{background: "rgba(16,185,129,0.08)"}}><Layers className="w-5 h-5 text-emerald-500" /></div><div><p className="text-xs font-semibold text-[var(--color-secondary)] uppercase tracking-wider">Returned</p><p className="text-2xl font-extrabold text-[var(--color-secondary)]">{returnedCount}</p></div></div>
      </div>

      <div className="card">
        <div className="flex flex-col sm:flex-row items-center gap-3">
          <div className="relative w-full sm:w-80">
            <Search className="input-icon" />
            <input type="text" placeholder="Search by user, book, email..." value={search} onChange={e => setSearch(e.target.value)} className="input-field pl-9" />
          </div>
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <Filter className="w-4 h-4 text-[var(--text-tertiary)] shrink-0" />
            <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} className="select-field w-full sm:w-auto">
              <option value="ALL">All Statuses</option>
              <option value={BorrowStatus.BORROWED}>BORROWED</option>
              <option value={BorrowStatus.OVERDUE}>OVERDUE</option>
              <option value={BorrowStatus.RETURNED}>RETURNED</option>
            </select>
          </div>
        </div>
      </div>

      <div className="card overflow-hidden p-0">
        <div className="overflow-x-auto">
          <table className="data-table">
            <thead><tr><th>ID</th><th>Member</th><th>Book</th><th>Issued</th><th>Due</th><th>Returned</th><th>Status</th><th className="text-right">Action</th></tr></thead>
            <tbody>
              {loading ? <tr><td colSpan={8} className="text-center text-[var(--text-secondary)] py-10">Loading...</td></tr>
              : filtered.length === 0 ? <tr><td colSpan={8} className="text-center text-[var(--text-secondary)] py-10">No records found</td></tr>
              : filtered.map(rec => {
                const isActive = rec.status === BorrowStatus.BORROWED || rec.status === BorrowStatus.OVERDUE;
                return (
                  <tr key={rec.id}>
                    <td className="font-mono text-xs text-[var(--text-tertiary)]">#{rec.id}</td>
                    <td><p className="font-semibold text-sm">{rec.userName}</p><p className="text-[11px] font-mono text-[var(--text-tertiary)]">{rec.userEmail}</p></td>
                    <td><p className="text-sm font-semibold line-clamp-1">{rec.bookTitle}</p><p className="text-[11px] font-mono text-[var(--text-tertiary)]">ISBN: {rec.bookIsbn}</p></td>
                    <td className="font-mono text-xs">{rec.issueDate}</td>
                    <td className={`font-mono text-xs font-bold ${rec.status === BorrowStatus.OVERDUE ? "text-red-500" : "text-amber-500"}`}>{rec.dueDate}</td>
                    <td className="font-mono text-xs text-[var(--text-tertiary)]">{rec.returnDate || "—"}</td>
                    <td><span className="badge" style={{background: rec.status === BorrowStatus.RETURNED ? "rgba(16,185,129,0.1)" : rec.status === BorrowStatus.OVERDUE ? "rgba(239,68,68,0.1)" : "rgba(245,158,11,0.1)", color: rec.status === BorrowStatus.RETURNED ? "var(--color-secondary)" : rec.status === BorrowStatus.OVERDUE ? "var(--color-danger)" : "var(--color-warning)"}}>{rec.status}</span></td>
                    <td className="text-right">{isActive ? <button onClick={() => handleReturn(rec.id)} disabled={returningId === rec.id} className="btn btn-secondary text-xs px-3 py-1.5">{returningId === rec.id ? "Returning..." : "Return"}</button> : <span className="text-[11px] text-[var(--text-tertiary)] font-medium italic">Completed</span>}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
