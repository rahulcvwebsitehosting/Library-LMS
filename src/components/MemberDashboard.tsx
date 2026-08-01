import React, { useState, useEffect, useCallback } from "react";
import { BookMarked, Calendar, AlertTriangle, CheckCircle2, Clock, RefreshCw } from "lucide-react";
import { BorrowRecordResponse, BorrowStatus, AuthState } from "../types";

interface MemberDashboardProps { auth: AuthState; onReturnBook: (recordId: number) => Promise<void>; refreshTrigger: number; }

export const MemberDashboard: React.FC<MemberDashboardProps> = ({ auth, onReturnBook, refreshTrigger }) => {
  const [history, setHistory] = useState<BorrowRecordResponse[]>([]);
  const [loading, setLoading] = useState(false);
  const [returningId, setReturningId] = useState<number | null>(null);

  const fetchHistory = useCallback(async () => {
    if (!auth.user || !auth.token) return; setLoading(true);
    try { const res = await fetch(`/api/borrow/user/${auth.user.id}`, { headers: { Authorization: `Bearer ${auth.token}` } }); if (!res.ok) throw new Error("Failed"); const data = await res.json(); setHistory(data || []); }
    catch (err: any) { console.error(err); }
    finally { setLoading(false); }
  }, [auth, refreshTrigger]);

  useEffect(() => { fetchHistory(); }, [fetchHistory]);

  const handleReturn = async (recordId: number) => { setReturningId(recordId); try { await onReturnBook(recordId); await fetchHistory(); } catch (err: any) { alert(err.message); } finally { setReturningId(null); } };

  const activeLoans = history.filter(r => r.status === BorrowStatus.BORROWED || r.status === BorrowStatus.OVERDUE);
  const overdueCount = history.filter(r => r.status === BorrowStatus.OVERDUE).length;
  const returnedCount = history.filter(r => r.status === BorrowStatus.RETURNED).length;

  return (
    <div className="space-y-6 animate-fade-in">

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div><h1 className="page-title">My Loans</h1><p className="page-subtitle">Track your borrowed books and return them</p></div>
        <button onClick={fetchHistory} className="btn btn-ghost text-xs"><RefreshCw className="w-3.5 h-3.5" />Refresh</button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          { label: "Active", value: activeLoans.length, icon: BookMarked, bg: "rgba(99,102,241,0.08)", color: "var(--color-primary)" },
          { label: "Overdue", value: overdueCount, icon: AlertTriangle, bg: "rgba(239,68,68,0.08)", color: "var(--color-danger)" },
          { label: "Returned", value: returnedCount, icon: CheckCircle2, bg: "rgba(16,185,129,0.08)", color: "var(--color-secondary)" }
        ].map(item => (
          <div key={item.label} className="stat-card">
            <div className="stat-icon" style={{background: item.bg}}>
              <item.icon className="w-5 h-5" style={{color: item.color}} />
            </div>
            <div>
              <p className="text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wider">{item.label}</p>
              <p className="text-2xl font-extrabold text-[var(--text)]">{item.value}</p>
            </div>
          </div>
        ))}
      </div>

      {overdueCount > 0 && (
        <div className="card border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/20">
          <div className="flex items-center gap-3 text-amber-700 dark:text-amber-400 text-sm font-medium">
            <AlertTriangle className="w-5 h-5 shrink-0" />
            <span>You have <strong>{overdueCount} overdue</strong> book(s). Please return them promptly.</span>
          </div>
        </div>
      )}

      <div className="card">
        <h2 className="font-bold text-[var(--text)] mb-4 flex items-center gap-2 text-lg"><Clock className="w-5 h-5 text-indigo-500" />Currently Borrowed</h2>
        {loading ? <p className="text-sm text-[var(--text-secondary)] text-center py-10">Loading...</p>
        : activeLoans.length === 0 ? <p className="text-sm text-[var(--text-secondary)] text-center py-10 bg-[var(--bg-secondary)] rounded-xl">No active borrows</p>
        : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {activeLoans.map(item => {
              const isOverdue = item.status === BorrowStatus.OVERDUE;
              return (
                <div key={item.id} className="rounded-xl border border-[var(--border)] p-4 flex flex-col gap-3 transition-shadow hover:shadow-md"
                  style={{background: isOverdue ? "rgba(239,68,68,0.03)" : "var(--bg-secondary)"}}>
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span className="badge" style={{background: isOverdue ? "rgba(239,68,68,0.1)" : "rgba(99,102,241,0.08)", color: isOverdue ? "var(--color-danger)" : "var(--color-primary)"}}>{item.status}</span>
                      <span className="text-[11px] font-mono text-[var(--text-tertiary)] tracking-tight">ISBN: {item.bookIsbn}</span>
                    </div>
                    <h3 className="font-bold text-sm">{item.bookTitle}</h3>
                    <p className="text-xs text-[var(--text-secondary)] mt-0.5">by {item.bookAuthor}</p>
                    <div className="mt-3 grid grid-cols-2 gap-3 text-xs bg-[var(--bg)] p-3 rounded-xl border border-[var(--border)]">
                      <div><span className="text-[var(--text-tertiary)] block text-[10px] uppercase font-semibold tracking-wide mb-0.5">Issue</span><span className="font-mono font-medium">{item.issueDate}</span></div>
                      <div><span className="text-[var(--text-tertiary)] block text-[10px] uppercase font-semibold tracking-wide mb-0.5">Due</span><span className={`font-mono font-bold ${isOverdue ? "text-danger" : "text-amber-500"}`}>{item.dueDate}</span></div>
                    </div>
                  </div>
                  <button onClick={() => handleReturn(item.id)} disabled={returningId === item.id} className="btn btn-secondary w-full text-xs">{returningId === item.id ? "Processing..." : "Return Book"}</button>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <div className="card overflow-hidden">
        <h2 className="font-bold text-[var(--text)] mb-4 flex items-center gap-2 text-lg"><Calendar className="w-5 h-5 text-indigo-500" />Loan History</h2>
        <div className="overflow-x-auto">
          <table className="data-table">
            <thead><tr><th>ID</th><th>Book</th><th>Author</th><th>Issued</th><th>Due</th><th>Returned</th><th>Status</th></tr></thead>
            <tbody>
              {history.length === 0 ? <tr><td colSpan={7} className="text-center text-[var(--text-secondary)] py-8">No records yet</td></tr>
              : history.map(r => (
                <tr key={r.id}>
                  <td className="font-mono text-xs text-[var(--text-tertiary)]">#{r.id}</td><td className="font-semibold text-sm">{r.bookTitle}</td><td className="text-[var(--text-secondary)] text-xs">{r.bookAuthor}</td>
                  <td className="font-mono text-xs">{r.issueDate}</td><td className="font-mono text-xs">{r.dueDate}</td><td className="font-mono text-xs text-[var(--text-tertiary)]">{r.returnDate || "—"}</td>
                  <td><span className="badge" style={{background: r.status === BorrowStatus.RETURNED ? "rgba(16,185,129,0.1)" : r.status === BorrowStatus.OVERDUE ? "rgba(239,68,68,0.1)" : "rgba(245,158,11,0.1)", color: r.status === BorrowStatus.RETURNED ? "var(--color-secondary)" : r.status === BorrowStatus.OVERDUE ? "var(--color-danger)" : "var(--color-warning)"}}>{r.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
