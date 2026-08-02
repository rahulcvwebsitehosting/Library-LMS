import React, { useState, useEffect, useCallback } from "react";
import { Layers, Plus, RefreshCw, Search, Filter } from "lucide-react";
import { BorrowRecordResponse, BorrowStatus, AuthState } from "../types";

interface AdminBorrowManagementProps { auth: AuthState; onOpenIssueModal: () => void; onReturnBook: (recordId: number) => Promise<void>; refreshTrigger: number; }

// Sample borrow records so the page works without a backend
const SAMPLE_RECORDS: BorrowRecordResponse[] = [
  {
    id: 1, userId: 2, userName: "John Member", userEmail: "john@library.com",
    bookId: 1, bookTitle: "The Great Gatsby", bookAuthor: "F. Scott Fitzgerald", bookIsbn: "978-0-7432-7356-5",
    issueDate: "2026-07-18", dueDate: "2026-08-08", returnDate: null, status: BorrowStatus.BORROWED
  },
  {
    id: 2, userId: 3, userName: "Sara Wilson", userEmail: "sara@library.com",
    bookId: 2, bookTitle: "1984", bookAuthor: "George Orwell", bookIsbn: "978-0-452-28423-4",
    issueDate: "2026-06-20", dueDate: "2026-07-11", returnDate: null, status: BorrowStatus.OVERDUE
  },
  {
    id: 3, userId: 2, userName: "John Member", userEmail: "john@library.com",
    bookId: 3, bookTitle: "To Kill a Mockingbird", bookAuthor: "Harper Lee", bookIsbn: "978-0-06-112008-4",
    issueDate: "2026-05-02", dueDate: "2026-05-23", returnDate: "2026-05-20", status: BorrowStatus.RETURNED
  },
  {
    id: 4, userId: 3, userName: "Sara Wilson", userEmail: "sara@library.com",
    bookId: 5, bookTitle: "Pride and Prejudice", bookAuthor: "Jane Austen", bookIsbn: "978-0-14-143951-8",
    issueDate: "2026-06-05", dueDate: "2026-06-26", returnDate: "2026-06-24", status: BorrowStatus.RETURNED
  }
];

export const AdminBorrowManagement: React.FC<AdminBorrowManagementProps> = ({ auth, onOpenIssueModal, onReturnBook, refreshTrigger }) => {
  const [records, setRecords] = useState<BorrowRecordResponse[]>([]);
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);
  const [returningId, setReturningId] = useState<number | null>(null);

  const fetchAllRecords = useCallback(async () => {
    if (!auth.token) return; setLoading(true);
    try { const res = await fetch("/api/borrow/all", { headers: { Authorization: `Bearer ${auth.token}` } }); if (!res.ok) throw new Error("Failed"); const data = await res.json(); setRecords(data || []); }
    catch (err) { console.error(err); setRecords(SAMPLE_RECORDS); } finally { setLoading(false); }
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
    <div className="space-y-10 animate-fade-in">

      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6">
        <div>
          <h1 className="page-title">Borrow Management</h1>
          <p className="page-subtitle">Issue, return, and audit all library loans</p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={fetchAllRecords} className="btn btn-ghost">
            <span className="flex items-center gap-2">
              <RefreshCw className="w-3 h-3" strokeWidth={1.5} />Sync
            </span>
          </button>
          <button onClick={onOpenIssueModal} className="btn btn-primary">
            <span className="flex items-center gap-2">
              <Plus className="w-3.5 h-3.5" strokeWidth={1.5} />Issue Book
            </span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Total", value: records.length, color: "var(--text)" },
          { label: "Active", value: activeCount, color: "var(--color-warning)" },
          { label: "Overdue", value: overdueCount, color: "var(--color-danger)" },
          { label: "Returned", value: returnedCount, color: "var(--color-success)" }
        ].map(item => (
          <div key={item.label} className="stat-card">
            <div>
              <p className="text-[10px] font-medium text-[var(--text-secondary)] uppercase tracking-[0.2em]" style={{ fontFamily: "var(--font-body)" }}>
                {item.label}
              </p>
              <p className="text-2xl font-light mt-0.5 tracking-tight" style={{ fontFamily: "var(--font-heading)", color: item.color }}>
                {item.value}
              </p>
            </div>
          </div>
        ))}
      </div>

      <div className="card">
        <div className="flex flex-col sm:flex-row items-start sm:items-end gap-5">
          <div className="relative w-full sm:w-80">
            <Search className="absolute left-0 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-tertiary)] pointer-events-none" strokeWidth={1.5} />
            <input type="text" placeholder="Search by member, book, or email..." value={search} onChange={e => setSearch(e.target.value)} className="input-field pl-7" style={{ borderBottom: "1px solid var(--border-strong)" }} />
          </div>
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <Filter className="w-4 h-4 text-[var(--text-tertiary)] shrink-0" strokeWidth={1.5} />
            <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} className="select-field w-full sm:w-auto">
              <option value="ALL">All Statuses</option>
              <option value={BorrowStatus.BORROWED}>BORROWED</option>
              <option value={BorrowStatus.OVERDUE}>OVERDUE</option>
              <option value={BorrowStatus.RETURNED}>RETURNED</option>
            </select>
          </div>
        </div>
      </div>

      <div className="card overflow-hidden" style={{ padding: 0 }}>
        <div className="overflow-x-auto">
          <table className="data-table">
            <thead>
              <tr><th>ID</th><th>Member</th><th>Book</th><th>Issued</th><th>Due</th><th>Returned</th><th>Status</th><th className="text-right">Action</th></tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={8} className="text-center text-[var(--text-secondary)] py-12 text-sm" style={{ fontFamily: "var(--font-body)" }}>Loading...</td></tr>
              ) : filtered.length === 0 ? (
                <tr><td colSpan={8} className="text-center text-[var(--text-secondary)] py-12 text-sm" style={{ fontFamily: "var(--font-body)" }}>No records found</td></tr>
              ) : filtered.map(rec => {
                const isActive = rec.status === BorrowStatus.BORROWED || rec.status === BorrowStatus.OVERDUE;
                return (
                  <tr key={rec.id}>
                    <td className="text-xs text-[var(--text-tertiary)] tracking-wider" style={{ fontFamily: "var(--font-body)" }}>#{rec.id}</td>
                    <td>
                      <p className="text-sm font-medium" style={{ fontFamily: "var(--font-body)" }}>{rec.userName}</p>
                      <p className="text-[10px] text-[var(--text-tertiary)] tracking-wider" style={{ fontFamily: "var(--font-body)" }}>{rec.userEmail}</p>
                    </td>
                    <td>
                      <p className="text-sm font-medium line-clamp-1" style={{ fontFamily: "var(--font-body)" }}>{rec.bookTitle}</p>
                      <p className="text-[10px] text-[var(--text-tertiary)] tracking-wider" style={{ fontFamily: "var(--font-body)" }}>{rec.bookIsbn}</p>
                    </td>
                    <td className="text-xs tracking-[0.04em]" style={{ fontFamily: "var(--font-body)" }}>{rec.issueDate}</td>
                    <td className={`text-xs font-medium tracking-[0.04em] ${rec.status === BorrowStatus.OVERDUE ? "text-[var(--color-danger)]" : "text-[var(--color-warning)]"}`} style={{ fontFamily: "var(--font-body)" }}>{rec.dueDate}</td>
                    <td className="text-xs text-[var(--text-tertiary)] tracking-[0.04em]" style={{ fontFamily: "var(--font-body)" }}>{rec.returnDate || "—"}</td>
                    <td>
                      <span className="badge" style={{
                        background: rec.status === BorrowStatus.RETURNED ? "rgba(45,106,79,0.08)" : rec.status === BorrowStatus.OVERDUE ? "rgba(192,57,43,0.08)" : "rgba(184,134,11,0.08)",
                        color: rec.status === BorrowStatus.RETURNED ? "var(--color-success)" : rec.status === BorrowStatus.OVERDUE ? "var(--color-danger)" : "var(--color-warning)"
                      }}>
                        {rec.status}
                      </span>
                    </td>
                    <td className="text-right">
                      {isActive ? (
                        <button onClick={() => handleReturn(rec.id)} disabled={returningId === rec.id} className="btn btn-secondary text-xs" style={{ height: "2.25rem", padding: "0 1rem" }}>
                          <span>{returningId === rec.id ? "Returning..." : "Return"}</span>
                        </button>
                      ) : (
                        <span className="text-[10px] text-[var(--text-tertiary)] italic tracking-[0.08em] uppercase" style={{ fontFamily: "var(--font-body)" }}>Completed</span>
                      )}
                    </td>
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
