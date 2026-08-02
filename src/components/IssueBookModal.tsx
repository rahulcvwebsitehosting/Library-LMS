import React, { useState, useEffect } from "react";
import { X, Calendar, User as UserIcon, BookOpen, AlertTriangle } from "lucide-react";
import { Book, User, AuthState } from "../types";

interface IssueBookModalProps { isOpen: boolean; onClose: () => void; auth: AuthState; onIssueBook: (userId: number, bookId: number) => Promise<void>; }

// Demo fallback data when the backend is unavailable
const DEMO_USERS: User[] = [
  { id: 1, name: "Admin User", email: "admin@library.com", role: "ADMIN" as any, isActive: true },
  { id: 2, name: "John Member", email: "john@library.com", role: "MEMBER" as any, isActive: true },
  { id: 3, name: "Sara Wilson", email: "sara@library.com", role: "MEMBER" as any, isActive: true }
];
const DEMO_BOOKS: Book[] = [
  { id: 1, title: "The Great Gatsby", author: "F. Scott Fitzgerald", isbn: "978-0-7432-7356-5", genre: "Classic", totalCopies: 4, availableCopies: 3 },
  { id: 2, title: "1984", author: "George Orwell", isbn: "978-0-452-28423-4", genre: "Dystopian", totalCopies: 5, availableCopies: 2 },
  { id: 3, title: "To Kill a Mockingbird", author: "Harper Lee", isbn: "978-0-06-112008-4", genre: "Classic", totalCopies: 3, availableCopies: 1 },
  { id: 4, title: "Pride and Prejudice", author: "Jane Austen", isbn: "978-0-14-143951-8", genre: "Romance", totalCopies: 4, availableCopies: 4 }
];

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
      .catch(err => { console.error(err); setUsers(DEMO_USERS); setBooks(DEMO_BOOKS); }).finally(() => setLoadingData(false));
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
                <label className="block text-xs font-medium mb-2 text-[var(--text-secondary)] " style={{ fontFamily: "var(--font-body)" }}>
                  <UserIcon className="w-3 h-3 inline mr-1.5" strokeWidth={1.5} />Member
                </label>
                <select value={selectedUserId} onChange={e => setSelectedUserId(Number(e.target.value))} className="select-field">
                  <option value="">Select a member...</option>
                  {activeUsers.map(u => <option key={u.id} value={u.id}>{u.name} — {u.email}</option>)}
                </select>
                {users.filter(u => !u.isActive).length > 0 && (
                  <p className="text-xs text-[var(--color-warning)] mt-1 flex items-center gap-1 " style={{ fontFamily: "var(--font-body)" }}>
                    <AlertTriangle className="w-3 h-3" strokeWidth={1.5} />{users.filter(u => !u.isActive).length} deactivated users excluded
                  </p>
                )}
              </div>

              <div>
                <label className="block text-xs font-medium mb-2 text-[var(--text-secondary)] " style={{ fontFamily: "var(--font-body)" }}>
                  <BookOpen className="w-3 h-3 inline mr-1.5" strokeWidth={1.5} />Book
                </label>
                <select value={selectedBookId} onChange={e => setSelectedBookId(Number(e.target.value))} className="select-field">
                  <option value="">Select a book...</option>
                  {books.map(b => <option key={b.id} value={b.id}>{b.title} ({b.availableCopies} available)</option>)}
                </select>
              </div>

              <div className="p-5 border border-[var(--border)]" style={{ background: "var(--bg-secondary)" }}>
                <p className="text-xs font-medium text-[var(--text-secondary)]  mb-3" style={{ fontFamily: "var(--font-body)" }}>Loan Terms</p>
                <div className="flex justify-between text-xs mb-2" style={{ fontFamily: "var(--font-body)" }}>
                  <span className="text-[var(--text-secondary)] ">Issue Date</span>
                  <span className="font-medium ">{todayStr}</span>
                </div>
                <div className="flex justify-between text-xs" style={{ fontFamily: "var(--font-body)" }}>
                  <span className="text-[var(--text-secondary)] ">Due Date (14d)</span>
                  <span className="font-medium " style={{ color: "#b8860b" }}>{dueDateStr}</span>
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
