import React, { useState, useEffect } from "react";
import { X, Calendar, User as UserIcon, BookOpen, AlertTriangle } from "lucide-react";
import { Book, User, AuthState } from "../types";

interface IssueBookModalProps { isOpen: boolean; onClose: () => void; auth: AuthState; onIssueBook: (userId: number, bookId: number) => Promise<void>; }

export const IssueBookModal: React.FC<IssueBookModalProps> = ({ isOpen, onClose, auth, onIssueBook }) => {
  const [users, setUsers] = useState<User[]>([]);
  const [books, setBooks] = useState<Book[]>([]);
  const [selectedUserId, setSelectedUserId] = useState<number | "">("");
  const [selectedBookId, setSelectedBookId] = useState<number | "">("");
  const [loadingData, setLoadingData] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen || !auth.token) return; setLoadingData(true); setErrorMsg(null);
    Promise.all([
      fetch("/api/users", { headers: { Authorization: `Bearer ${auth.token}` } }).then(r => r.json()),
      fetch("/api/books?size=100").then(r => r.json())
    ]).then(([userData, bookData]) => { setUsers(userData || []); setBooks((bookData.content || []).filter((b: Book) => b.availableCopies > 0)); })
      .catch(err => setErrorMsg(err.message)).finally(() => setLoadingData(false));
  }, [isOpen, auth.token]);

  if (!isOpen) return null;

  const activeUsers = users.filter(u => u.isActive);
  const todayStr = new Date().toLocaleDateString();
  const dueDate = new Date(); dueDate.setDate(dueDate.getDate() + 14); const dueDateStr = dueDate.toLocaleDateString();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault(); if (!selectedUserId || !selectedBookId) { setErrorMsg("Please select a member and a book."); return; }
    setSubmitting(true); setErrorMsg(null);
    try { await onIssueBook(Number(selectedUserId), Number(selectedBookId)); onClose(); }
    catch (err: any) { setErrorMsg(err.message); }
    finally { setSubmitting(false); }
  };

  return (
    <div className="modal-backdrop">
      <div className="modal-panel max-w-lg animate-slide-up">
        <div className="modal-header">
          <h2>Issue Book</h2>
          <button onClick={onClose} className="p-1.5 text-[var(--text-secondary)] hover:text-[var(--text)] transition-colors duration-500">
            <X className="w-4 h-4" strokeWidth={1.5} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="modal-body space-y-5">
          {errorMsg && (
            <div className="p-4 text-sm text-[var(--color-danger)] border border-[var(--color-danger)]/20" style={{ fontFamily: "var(--font-body)", background: "rgba(192,57,43,0.04)" }}>
              {errorMsg}
            </div>
          )}
          {loadingData ? <p className="text-sm text-[var(--text-secondary)] text-center py-8" style={{ fontFamily: "var(--font-body)" }}>Loading...</p> : (
            <>
              <div>
                <label className="block text-[10px] font-medium mb-2 text-[var(--text-secondary)] uppercase tracking-[0.2em]" style={{ fontFamily: "var(--font-body)" }}>
                  <UserIcon className="w-3 h-3 inline mr-1.5" strokeWidth={1.5} />Member
                </label>
                <select value={selectedUserId} onChange={e => setSelectedUserId(Number(e.target.value))} className="select-field">
                  <option value="">Select a member...</option>
                  {activeUsers.map(u => <option key={u.id} value={u.id}>{u.name} — {u.email}</option>)}
                </select>
                {users.filter(u => !u.isActive).length > 0 && (
                  <p className="text-[10px] text-[var(--color-warning)] mt-1 flex items-center gap-1 tracking-[0.08em] uppercase" style={{ fontFamily: "var(--font-body)" }}>
                    <AlertTriangle className="w-3 h-3" strokeWidth={1.5} />{users.filter(u => !u.isActive).length} deactivated users excluded
                  </p>
                )}
              </div>

              <div>
                <label className="block text-[10px] font-medium mb-2 text-[var(--text-secondary)] uppercase tracking-[0.2em]" style={{ fontFamily: "var(--font-body)" }}>
                  <BookOpen className="w-3 h-3 inline mr-1.5" strokeWidth={1.5} />Book
                </label>
                <select value={selectedBookId} onChange={e => setSelectedBookId(Number(e.target.value))} className="select-field">
                  <option value="">Select a book...</option>
                  {books.map(b => <option key={b.id} value={b.id}>{b.title} ({b.availableCopies} available)</option>)}
                </select>
              </div>

              <div className="p-5 border border-[var(--border)]" style={{ background: "var(--bg-secondary)" }}>
                <p className="text-[10px] font-medium text-[var(--text-secondary)] uppercase tracking-[0.25em] mb-3" style={{ fontFamily: "var(--font-body)" }}>Loan Terms</p>
                <div className="flex justify-between text-xs mb-2" style={{ fontFamily: "var(--font-body)" }}>
                  <span className="text-[var(--text-secondary)] tracking-[0.04em]">Issue Date</span>
                  <span className="font-medium tracking-[0.04em]">{todayStr}</span>
                </div>
                <div className="flex justify-between text-xs" style={{ fontFamily: "var(--font-body)" }}>
                  <span className="text-[var(--text-secondary)] tracking-[0.04em]">Due Date (14d)</span>
                  <span className="font-medium tracking-[0.04em]" style={{ color: "#b8860b" }}>{dueDateStr}</span>
                </div>
              </div>
            </>
          )}

          <div className="modal-footer">
            <button type="button" onClick={onClose} className="btn btn-ghost"><span>Cancel</span></button>
            <button type="submit" disabled={submitting || books.length === 0 || activeUsers.length === 0} className="btn btn-primary">
              <span>{submitting ? "Processing..." : "Issue Book"}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
