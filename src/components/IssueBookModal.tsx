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
    e.preventDefault(); if (!selectedUserId || !selectedBookId) { setErrorMsg("Select a member and a book"); return; }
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
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-[var(--bg-tertiary)] text-[var(--text-secondary)] transition-colors"><X className="w-5 h-5" /></button>
        </div>

        <form onSubmit={handleSubmit} className="modal-body space-y-4">
          {errorMsg && <div className="p-3 rounded-lg text-sm font-medium text-red-700 bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-800">{errorMsg}</div>}
          {loadingData ? <p className="text-sm text-[var(--text-secondary)] text-center py-8">Loading...</p> : (
            <>
              <div>
                <label className="block text-xs font-semibold mb-1.5 text-[var(--text-secondary)] uppercase tracking-wider flex items-center gap-1.5"><UserIcon className="w-3.5 h-3.5" />Member</label>
                <select value={selectedUserId} onChange={e => setSelectedUserId(Number(e.target.value))} className="select-field">
                  <option value="">Select a member...</option>
                  {activeUsers.map(u => <option key={u.id} value={u.id}>{u.name} — {u.email}</option>)}
                </select>
                {users.filter(u => !u.isActive).length > 0 && <p className="text-[11px] text-amber-600 dark:text-amber-400 mt-1 flex items-center gap-1 font-medium"><AlertTriangle className="w-3 h-3" />{users.filter(u => !u.isActive).length} deactivated users excluded</p>}
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1.5 text-[var(--text-secondary)] uppercase tracking-wider flex items-center gap-1.5"><BookOpen className="w-3.5 h-3.5" />Book</label>
                <select value={selectedBookId} onChange={e => setSelectedBookId(Number(e.target.value))} className="select-field">
                  <option value="">Select a book...</option>
                  {books.map(b => <option key={b.id} value={b.id}>{b.title} ({b.availableCopies} copies)</option>)}
                </select>
              </div>

              <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-secondary)] p-4 text-xs space-y-2.5">
                <span className="text-[11px] font-bold text-[var(--text-secondary)] uppercase tracking-widest">Loan Terms</span>
                <div className="flex justify-between"><span className="flex items-center gap-1.5 text-[var(--text-secondary)] font-medium"><Calendar className="w-3 h-3 text-emerald-500" />Issue Date</span><span className="font-mono font-semibold">{todayStr}</span></div>
                <div className="flex justify-between"><span className="flex items-center gap-1.5 text-[var(--text-secondary)] font-medium"><Calendar className="w-3 h-3 text-amber-500" />Due Date (14d)</span><span className="font-mono font-bold text-amber-600">{dueDateStr}</span></div>
              </div>
            </>
          )}

          <div className="modal-footer">
            <button type="button" onClick={onClose} className="btn btn-ghost">Cancel</button>
            <button type="submit" disabled={submitting || books.length === 0 || activeUsers.length === 0} className="btn btn-primary">{submitting ? "Processing..." : "Issue Book"}</button>
          </div>
        </form>
      </div>
    </div>
  );
};
