import React, { useState, useEffect, useCallback } from "react";
import { BookMarked, AlertTriangle, CheckCircle2, Clock, RefreshCw } from "lucide-react";
import { BorrowRecordResponse, BorrowStatus, AuthState } from "../types";

interface MemberDashboardProps { auth: AuthState; onReturnBook: (recordId: number) => Promise<void>; refreshTrigger: number; }

// Sample loan data so the page works without a backend
const SAMPLE_HISTORY: BorrowRecordResponse[] = [
  {
    id: 1, userId: 2, userName: "John Member", userEmail: "john@library.com",
    bookId: 1, bookTitle: "The Great Gatsby", bookAuthor: "F. Scott Fitzgerald", bookIsbn: "978-0-7432-7356-5",
    issueDate: "2026-07-18", dueDate: "2026-08-08", returnDate: null, status: BorrowStatus.BORROWED
  },
  {
    id: 2, userId: 2, userName: "John Member", userEmail: "john@library.com",
    bookId: 2, bookTitle: "1984", bookAuthor: "George Orwell", bookIsbn: "978-0-452-28423-4",
    issueDate: "2026-06-20", dueDate: "2026-07-11", returnDate: null, status: BorrowStatus.OVERDUE
  },
  {
    id: 3, userId: 2, userName: "John Member", userEmail: "john@library.com",
    bookId: 3, bookTitle: "To Kill a Mockingbird", bookAuthor: "Harper Lee", bookIsbn: "978-0-06-112008-4",
    issueDate: "2026-05-02", dueDate: "2026-05-23", returnDate: "2026-05-20", status: BorrowStatus.RETURNED
  }
];

export const MemberDashboard: React.FC<MemberDashboardProps> = ({ auth, onReturnBook, refreshTrigger }) => {
  const [history, setHistory] = useState<BorrowRecordResponse[]>([]);
  const [loading, setLoading] = useState(false);
  const [returningId, setReturningId] = useState<number | null>(null);

  const fetchHistory = useCallback(async () => {
    if (!auth.user || !auth.token) return; setLoading(true);
    try { const res = await fetch(`/api/borrow/user/${auth.user.id}`, { headers: { Authorization: `Bearer ${auth.token}` } }); if (!res.ok) throw new Error("Failed"); const data = await res.json(); setHistory(data || []); }
    catch (err: any) { console.error(err); setHistory(SAMPLE_HISTORY); }
    finally { setLoading(false); }
  }, [auth, refreshTrigger]);

  useEffect(() => { fetchHistory(); }, [fetchHistory]);

  const handleReturn = async (recordId: number) => { setReturningId(recordId); try { await onReturnBook(recordId); await fetchHistory(); } catch (err: any) { alert(err.message); } finally { setReturningId(null); } };

  const activeLoans = history.filter(r => r.status === BorrowStatus.BORROWED || r.status === BorrowStatus.OVERDUE);
  const overdueCount = history.filter(r => r.status === BorrowStatus.OVERDUE).length;
  const returnedCount = history.filter(r => r.status === BorrowStatus.RETURNED).length;

  return (
    <div className="space-y-10 animate-fade-in">

      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6">
        <div>
          <h1 className="page-title">My Loans</h1>
          <p className="page-subtitle">Track borrowed books and returns</p>
        </div>
        <button onClick={fetchHistory} className="btn btn-ghost">
          <span className="flex items-center gap-2">
            <RefreshCw className="w-3 h-3" strokeWidth={1.5} />
            Refresh
          </span>
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          { label: "Active", value: activeLoans.length, icon: BookMarked, color: "var(--text)" },
          { label: "Overdue", value: overdueCount, icon: AlertTriangle, color: "var(--color-danger)" },
          { label: "Returned", value: returnedCount, icon: CheckCircle2, color: "var(--color-success)" }
        ].map(item => (
          <div key={item.label} className="stat-card">
            <div className="stat-icon">
              <item.icon className="w-5 h-5" strokeWidth={1.5} style={{ color: item.color }} />
            </div>
            <div>
              <p className="text-[10px] font-medium text-[var(--text-secondary)] uppercase tracking-[0.2em]" style={{ fontFamily: "var(--font-body)" }}>
                {item.label}
              </p>
              <p className="text-2xl font-light mt-0.5 tracking-tight" style={{ fontFamily: "var(--font-heading)", color: "var(--text)" }}>
                {item.value}
              </p>
            </div>
          </div>
        ))}
      </div>

      {overdueCount > 0 && (
        <div className="border border-[var(--color-danger)]/30 p-5" style={{ background: "rgba(192,57,43,0.03)" }}>
          <div className="flex items-center gap-3 text-sm text-[var(--color-danger)]" style={{ fontFamily: "var(--font-body)" }}>
            <AlertTriangle className="w-4 h-4 shrink-0" strokeWidth={1.5} />
            <span className="tracking-[0.02em]">You have <strong>{overdueCount} overdue</strong> book(s). Please return them.</span>
          </div>
        </div>
      )}

      <div className="card">
        <h2 className="text-xl font-normal leading-normal mb-6 flex items-center gap-2" style={{ fontFamily: "var(--font-heading)" }}>
          <Clock className="w-5 h-5" strokeWidth={1.5} style={{ color: "var(--accent)" }} />
          Currently Borrowed
        </h2>
        {loading ? (
          <p className="text-sm text-[var(--text-secondary)] text-center py-12" style={{ fontFamily: "var(--font-body)" }}>Loading...</p>
        ) : activeLoans.length === 0 ? (
          <p className="text-sm text-[var(--text-secondary)] text-center py-12 tracking-[0.04em]" style={{ fontFamily: "var(--font-body)", background: "var(--bg-secondary)" }}>
            No active borrows
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {activeLoans.map(item => {
              const isOverdue = item.status === BorrowStatus.OVERDUE;
              return (
                <div key={item.id} className="p-5 border border-[var(--border)] transition-all duration-700 hover:border-[var(--border-strong)]"
                  style={{ background: isOverdue ? "rgba(192,57,43,0.02)" : "var(--bg-secondary)" }}>
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <span className="badge" style={{
                        background: isOverdue ? "rgba(192,57,43,0.08)" : "rgba(212,175,55,0.06)",
                        color: isOverdue ? "var(--color-danger)" : "var(--color-warning)"
                      }}>
                        {item.status}
                      </span>
                      <span className="text-[10px] text-[var(--text-tertiary)] tracking-[0.08em] uppercase" style={{ fontFamily: "var(--font-body)" }}>
                        {item.bookIsbn}
                      </span>
                    </div>
                    <h3 className="text-base font-normal leading-normal" style={{ fontFamily: "var(--font-heading)" }}>
                      {item.bookTitle}
                    </h3>
                    <p className="text-xs text-[var(--text-secondary)] mt-1 tracking-[0.04em] uppercase" style={{ fontFamily: "var(--font-body)" }}>
                      {item.bookAuthor}
                    </p>
                    <div className="mt-4 pt-4 border-t border-[var(--border)] grid grid-cols-2 gap-4 text-xs">
                      <div>
                        <span className="text-[10px] text-[var(--text-tertiary)] block uppercase tracking-[0.2em] mb-1" style={{ fontFamily: "var(--font-body)" }}>Issue</span>
                        <span className="tracking-[0.04em]" style={{ fontFamily: "var(--font-body)" }}>{item.issueDate}</span>
                      </div>
                      <div>
                        <span className="text-[10px] text-[var(--text-tertiary)] block uppercase tracking-[0.2em] mb-1" style={{ fontFamily: "var(--font-body)" }}>Due</span>
                        <span className={`font-medium tracking-[0.04em] ${isOverdue ? "text-[var(--color-danger)]" : "text-[var(--color-warning)]"}`} style={{ fontFamily: "var(--font-body)" }}>
                          {item.dueDate}
                        </span>
                      </div>
                    </div>
                  </div>
                  <button onClick={() => handleReturn(item.id)} disabled={returningId === item.id}
                    className="btn btn-primary w-full mt-4">
                    <span className="text-xs">{returningId === item.id ? "Processing..." : "Return Book"}</span>
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <div className="card overflow-hidden" style={{ padding: 0 }}>
        <div style={{ padding: "1.5rem 1.5rem 0 1.5rem" }}>
          <h2 className="text-xl font-normal leading-normal mb-4 flex items-center gap-2" style={{ fontFamily: "var(--font-heading)" }}>
            Loan History
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="data-table">
            <thead>
              <tr><th>ID</th><th>Book</th><th>Author</th><th>Issued</th><th>Due</th><th>Returned</th><th>Status</th></tr>
            </thead>
            <tbody>
              {history.length === 0 ? (
                <tr><td colSpan={7} className="text-center text-[var(--text-secondary)] py-10 text-sm" style={{ fontFamily: "var(--font-body)" }}>No records yet</td></tr>
              ) : history.map(r => (
                <tr key={r.id}>
                  <td className="text-xs text-[var(--text-tertiary)] tracking-wider" style={{ fontFamily: "var(--font-body)" }}>#{r.id}</td>
                  <td className="text-sm font-medium" style={{ fontFamily: "var(--font-body)" }}>{r.bookTitle}</td>
                  <td className="text-xs text-[var(--text-secondary)] tracking-[0.04em] uppercase" style={{ fontFamily: "var(--font-body)" }}>{r.bookAuthor}</td>
                  <td className="text-xs tracking-[0.04em]" style={{ fontFamily: "var(--font-body)" }}>{r.issueDate}</td>
                  <td className="text-xs tracking-[0.04em]" style={{ fontFamily: "var(--font-body)" }}>{r.dueDate}</td>
                  <td className="text-xs text-[var(--text-tertiary)] tracking-[0.04em]" style={{ fontFamily: "var(--font-body)" }}>{r.returnDate || "—"}</td>
                  <td>
                    <span className="badge" style={{
                      background: r.status === BorrowStatus.RETURNED ? "rgba(45,106,79,0.08)" : r.status === BorrowStatus.OVERDUE ? "rgba(192,57,43,0.08)" : "rgba(184,134,11,0.08)",
                      color: r.status === BorrowStatus.RETURNED ? "var(--color-success)" : r.status === BorrowStatus.OVERDUE ? "var(--color-danger)" : "var(--color-warning)"
                    }}>
                      {r.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
