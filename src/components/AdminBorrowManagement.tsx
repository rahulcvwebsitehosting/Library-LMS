import React, { useState, useEffect, useCallback } from "react";
import { Layers, Plus, CheckCircle2, AlertTriangle, Search, Filter, RefreshCw } from "lucide-react";
import { BorrowRecordResponse, BorrowStatus, AuthState } from "../types";

interface AdminBorrowManagementProps {
  auth: AuthState;
  onOpenIssueModal: () => void;
  onReturnBook: (recordId: number) => Promise<void>;
  refreshTrigger: number;
}

export const AdminBorrowManagement: React.FC<AdminBorrowManagementProps> = ({
  auth,
  onOpenIssueModal,
  onReturnBook,
  refreshTrigger
}) => {
  const [records, setRecords] = useState<BorrowRecordResponse[]>([]);
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);
  const [returningId, setReturningId] = useState<number | null>(null);

  const fetchAllRecords = useCallback(async () => {
    if (!auth.token) return;
    setLoading(true);
    try {
      const res = await fetch("/api/borrow/all", {
        headers: { Authorization: `Bearer ${auth.token}` }
      });
      if (!res.ok) throw new Error("Failed to fetch borrow records");
      const data = await res.json();
      setRecords(data || []);
    } catch (err: any) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [auth, refreshTrigger]);

  useEffect(() => {
    fetchAllRecords();
  }, [fetchAllRecords]);

  const handleReturn = async (recordId: number) => {
    setReturningId(recordId);
    try {
      await onReturnBook(recordId);
      await fetchAllRecords();
    } catch (err: any) {
      alert(err.message || "Failed to return book");
    } finally {
      setReturningId(null);
    }
  };

  const filteredRecords = records.filter(r => {
    const matchesStatus = statusFilter === "ALL" || r.status === statusFilter;
    const query = search.toLowerCase();
    const matchesSearch =
      r.userName.toLowerCase().includes(query) ||
      r.userEmail.toLowerCase().includes(query) ||
      r.bookTitle.toLowerCase().includes(query) ||
      r.bookIsbn.includes(query);
    return matchesStatus && matchesSearch;
  });

  const totalCount = records.length;
  const activeCount = records.filter(r => r.status === BorrowStatus.BORROWED).length;
  const overdueCount = records.filter(r => r.status === BorrowStatus.OVERDUE).length;
  const returnedCount = records.filter(r => r.status === BorrowStatus.RETURNED).length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="card">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold flex items-center gap-2">
              <Layers className="w-6 h-6 text-warning" />
              Circulation Control
            </h1>
            <p className="text-sm text-text-light mt-1">
              Admin portal to issue books, process returns, and audit loans across all members.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={fetchAllRecords}
              className="btn btn-outline text-xs"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Sync
            </button>
            <button
              onClick={onOpenIssueModal}
              className="btn btn-warning text-sm"
            >
              <Plus className="w-4 h-4" />
              Issue Book to Member
            </button>
          </div>
        </div>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="card">
          <p className="text-xs text-text-light font-medium uppercase">Total Transactions</p>
          <p className="text-2xl font-bold mt-1">{totalCount}</p>
        </div>
        <div className="card">
          <p className="text-xs text-warning font-medium uppercase">Active Borrowed</p>
          <p className="text-2xl font-bold mt-1 text-warning">{activeCount}</p>
        </div>
        <div className="card">
          <p className="text-xs text-danger font-medium uppercase">Overdue Loans</p>
          <p className="text-2xl font-bold mt-1 text-danger">{overdueCount}</p>
        </div>
        <div className="card">
          <p className="text-xs text-secondary font-medium uppercase">Returned Books</p>
          <p className="text-2xl font-bold mt-1 text-secondary">{returnedCount}</p>
        </div>
      </div>

      {/* Search & Filter */}
      <div className="card flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 absolute left-3.5 top-2.5 text-text-lighter" />
          <input
            type="text"
            placeholder="Filter by user, book title, email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="form-control pl-10"
          />
        </div>
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <Filter className="w-4 h-4 text-text-lighter shrink-0" />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="form-select w-full sm:w-auto"
          >
            <option value="ALL">All Statuses</option>
            <option value={BorrowStatus.BORROWED}>BORROWED</option>
            <option value={BorrowStatus.OVERDUE}>OVERDUE</option>
            <option value={BorrowStatus.RETURNED}>RETURNED</option>
          </select>
        </div>
      </div>

      {/* Records Table */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Member</th>
                <th>Book</th>
                <th>Issue Date</th>
                <th>Due Date</th>
                <th>Return Date</th>
                <th>Status</th>
                <th className="text-right">Action</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={8} className="py-8 text-center text-text-light">
                    Loading records...
                  </td>
                </tr>
              ) : filteredRecords.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-8 text-center text-text-light">
                    No records found matching criteria.
                  </td>
                </tr>
              ) : (
                filteredRecords.map((rec) => {
                  const isActive = rec.status === BorrowStatus.BORROWED || rec.status === BorrowStatus.OVERDUE;
                  return (
                    <tr key={rec.id}>
                      <td className="py-3.5 px-4 font-mono text-xs text-text-lighter">#{rec.id}</td>
                      <td className="py-3.5 px-4">
                        <p className="font-semibold text-sm">{rec.userName}</p>
                        <p className="text-xs text-text-lighter font-mono">{rec.userEmail}</p>
                      </td>
                      <td className="py-3.5 px-4">
                        <p className="font-medium line-clamp-1">{rec.bookTitle}</p>
                        <p className="text-xs text-text-lighter font-mono">ISBN: {rec.bookIsbn}</p>
                      </td>
                      <td className="py-3.5 px-4 font-mono text-xs">{rec.issueDate}</td>
                      <td className="py-3.5 px-4 font-mono text-xs">
                        <span className={rec.status === BorrowStatus.OVERDUE ? "text-danger font-bold" : "text-warning"}>
                          {rec.dueDate}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 font-mono text-xs text-text-lighter">{rec.returnDate || "—"}</td>
                      <td className="py-3.5 px-4">
                        <span className={`badge ${rec.status === BorrowStatus.RETURNED ? 'badge-secondary' : rec.status === BorrowStatus.OVERDUE ? 'badge-danger' : 'badge-warning'} text-xs`}>
                          {rec.status}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        {isActive ? (
                          <button
                            onClick={() => handleReturn(rec.id)}
                            disabled={returningId === rec.id}
                            className="btn btn-secondary text-xs px-3 py-1.5"
                          >
                            {returningId === rec.id ? "Returning..." : "Process Return"}
                          </button>
                        ) : (
                          <span className="text-xs text-text-lighter italic">Completed</span>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};