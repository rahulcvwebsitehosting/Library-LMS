import React, { useState, useEffect, useCallback } from "react";
import { BookMarked, Calendar, AlertTriangle, CheckCircle2, Clock, RefreshCw } from "lucide-react";
import { BorrowRecordResponse, BorrowStatus, AuthState } from "../types";

interface MemberDashboardProps {
  auth: AuthState;
  onReturnBook: (recordId: number) => Promise<void>;
  refreshTrigger: number;
}

export const MemberDashboard: React.FC<MemberDashboardProps> = ({
  auth,
  onReturnBook,
  refreshTrigger
}) => {
  const [history, setHistory] = useState<BorrowRecordResponse[]>([]);
  const [loading, setLoading] = useState(false);
  const [returningId, setReturningId] = useState<number | null>(null);

  const fetchHistory = useCallback(async () => {
    if (!auth.user || !auth.token) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/borrow/user/${auth.user.id}`, {
        headers: { Authorization: `Bearer ${auth.token}` }
      });
      if (!res.ok) throw new Error("Failed to fetch borrowing history");
      const data = await res.json();
      setHistory(data || []);
    } catch (err: any) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [auth, refreshTrigger]);

  useEffect(() => {
    fetchHistory();
  }, [fetchHistory]);

  const handleReturn = async (recordId: number) => {
    setReturningId(recordId);
    try {
      await onReturnBook(recordId);
      await fetchHistory();
    } catch (err: any) {
      alert(err.message || "Failed to return book");
    } finally {
      setReturningId(null);
    }
  };

  const activeLoans = history.filter(r => r.status === BorrowStatus.BORROWED || r.status === BorrowStatus.OVERDUE);
  const overdueCount = history.filter(r => r.status === BorrowStatus.OVERDUE).length;
  const returnedCount = history.filter(r => r.status === BorrowStatus.RETURNED).length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="card">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold flex items-center gap-2">
              My Borrowed Books
            </h1>
            <p className="text-sm text-text-light mt-1">
              Track your current loans, due dates, and return books.
            </p>
          </div>
          <button
            onClick={fetchHistory}
            className="btn btn-outline text-xs self-start md:self-auto"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Refresh
          </button>
        </div>
      </div>

      {/* Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="card flex items-center gap-4">
          <div className="p-3 bg-primary/20 text-primary rounded-lg border border-primary/30">
            <BookMarked className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-text-light font-medium uppercase">Active Loans</p>
            <p className="text-2xl font-bold mt-0.5">{activeLoans.length}</p>
          </div>
        </div>

        <div className="card flex items-center gap-4">
          <div className="p-3 bg-danger/20 text-danger rounded-lg border border-danger/30">
            <AlertTriangle className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-text-light font-medium uppercase">Overdue</p>
            <p className="text-2xl font-bold mt-0.5">{overdueCount}</p>
          </div>
        </div>

        <div className="card flex items-center gap-4">
          <div className="p-3 bg-secondary/20 text-secondary rounded-lg border border-secondary/30">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-text-light font-medium uppercase">Returned</p>
            <p className="text-2xl font-bold mt-0.5">{returnedCount}</p>
          </div>
        </div>
      </div>

      {/* Overdue Warning */}
      {overdueCount > 0 && (
        <div className="card bg-warning/5 border-warning/20">
          <div className="flex items-center gap-3 text-warning text-sm">
            <AlertTriangle className="w-5 h-5 text-warning shrink-0" />
            <p>
              You have <strong>{overdueCount} overdue book(s)</strong>. Please return them as soon as possible.
            </p>
          </div>
        </div>
      )}

      {/* Active Loans */}
      <div className="card">
        <h2 className="text-lg font-bold mb-4 flex items-center gap-2">
          <Clock className="w-5 h-5 text-primary" />
          Currently Borrowed
        </h2>

        {loading ? (
          <div className="py-8 text-center text-text-light text-sm">Loading...</div>
        ) : activeLoans.length === 0 ? (
          <div className="py-8 text-center text-text-light text-sm bg-background rounded-lg border border-border">
            No active borrows. Browse the catalog to borrow books!
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {activeLoans.map(item => {
              const isOverdue = item.status === BorrowStatus.OVERDUE;
              return (
                <div
                  key={item.id}
                  className={`p-4 rounded-lg border flex flex-col justify-between gap-4 ${isOverdue ? "bg-danger/5 border-danger/20" : "bg-background border-border"}`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span className="badge badge-primary text-xs">{item.status}</span>
                      <span className="text-[11px] font-mono text-text-lighter">ISBN: {item.bookIsbn}</span>
                    </div>

                    <h3 className="font-bold text-base">{item.bookTitle}</h3>
                    <p className="text-xs text-text-light mt-0.5">by {item.bookAuthor}</p>

                    <div className="mt-3 grid grid-cols-2 gap-2 text-xs bg-surface p-2.5 rounded-lg border border-border">
                      <div>
                        <span className="text-text-lighter block text-[10px] uppercase">Issue</span>
                        <span className="font-mono">{item.issueDate}</span>
                      </div>
                      <div>
                        <span className="text-text-lighter block text-[10px] uppercase">Due</span>
                        <span className={`font-mono font-bold ${isOverdue ? "text-danger" : "text-warning"}`}>
                          {item.dueDate}
                        </span>
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={() => handleReturn(item.id)}
                    disabled={returningId === item.id}
                    className="btn btn-secondary w-full py-2 text-xs"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    {returningId === item.id ? "Processing..." : "Return Book"}
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Full History */}
      <div className="card overflow-hidden">
        <h2 className="text-lg font-bold mb-4 flex items-center gap-2">
          <Calendar className="w-5 h-5 text-primary" />
          Complete Loan History
        </h2>

        <div className="overflow-x-auto">
          <table className="table">
            <thead>
              <tr>
                <th>Record ID</th>
                <th>Book Title</th>
                <th>Author</th>
                <th>Issued</th>
                <th>Due Date</th>
                <th>Returned</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {history.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center text-text-light py-6">
                    No borrowing records found.
                  </td>
                </tr>
              ) : (
                history.map(record => (
                  <tr key={record.id}>
                    <td className="py-3 px-4 font-mono text-xs text-text-lighter">#{record.id}</td>
                    <td className="py-3 px-4 font-medium">{record.bookTitle}</td>
                    <td className="py-3 px-4 text-text-light">{record.bookAuthor}</td>
                    <td className="py-3 px-4 font-mono text-xs">{record.issueDate}</td>
                    <td className="py-3 px-4 font-mono text-xs">{record.dueDate}</td>
                    <td className="py-3 px-4 font-mono text-xs text-text-lighter">{record.returnDate || "—"}</td>
                    <td className="py-3 px-4">
                      <span className={`badge ${record.status === BorrowStatus.RETURNED ? 'badge-secondary' : record.status === BorrowStatus.OVERDUE ? 'badge-danger' : 'badge-warning'} text-xs`}>
                        {record.status}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};