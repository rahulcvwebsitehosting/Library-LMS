import React, { useState, useEffect } from "react";
import { X, Layers, Calendar, User as UserIcon, BookOpen } from "lucide-react";
import { Book, User, AuthState } from "../types";

interface IssueBookModalProps {
  isOpen: boolean;
  onClose: () => void;
  auth: AuthState;
  onIssueBook: (userId: number, bookId: number) => Promise<void>;
}

export const IssueBookModal: React.FC<IssueBookModalProps> = ({
  isOpen,
  onClose,
  auth,
  onIssueBook
}) => {
  const [users, setUsers] = useState<User[]>([]);
  const [books, setBooks] = useState<Book[]>([]);
  const [selectedUserId, setSelectedUserId] = useState<number | "">("");
  const [selectedBookId, setSelectedBookId] = useState<number | "">("");
  const [loadingData, setLoadingData] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen || !auth.token) return;
    setLoadingData(true);
    setErrorMsg(null);

    Promise.all([
      fetch("/api/users", { headers: { Authorization: `Bearer ${auth.token}` } }).then(r => r.json()),
      fetch("/api/books?size=100").then(r => r.json())
    ])
      .then(([userData, bookData]) => {
        setUsers(userData || []);

        // Only show active users who can borrow
        const activeUsers = (userData || []).filter((u: User) => u.isActive);

        // Only show books with available copies
        const availBooks = (bookData.content || []).filter((b: Book) => b.availableCopies > 0);
        setBooks(availBooks);

        if (activeUsers && activeUsers.length > 0) setSelectedUserId(activeUsers[0].id);
        if (availBooks && availBooks.length > 0) setSelectedBookId(availBooks[0].id);
      })
      .catch(err => setErrorMsg(err.message))
      .finally(() => setLoadingData(false));
  }, [isOpen, auth.token]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUserId || !selectedBookId) {
      setErrorMsg("Please select both a member user and a book.");
      return;
    }

    setSubmitting(true);
    setErrorMsg(null);
    try {
      await onIssueBook(Number(selectedUserId), Number(selectedBookId));
      onClose();
    } catch (err: any) {
      setErrorMsg(err.message || "Failed to issue book");
    } finally {
      setSubmitting(false);
    }
  };

  const todayStr = new Date().toLocaleDateString();
  const dueDate = new Date();
  dueDate.setDate(dueDate.getDate() + 14);
  const dueDateStr = dueDate.toLocaleDateString();

  const activeUsers = users.filter(u => u.isActive);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black bg-opacity-50">
      <div className="bg-surface rounded-lg w-full max-w-lg overflow-hidden shadow-2xl">
        {/* Header */}
        <div className="px-6 py-4 border-b border-border flex items-center justify-between">
          <h2 className="text-lg font-bold flex items-center gap-2">
            <Layers className="w-5 h-5 text-warning" />
            Issue Book to Library Member
          </h2>
          <button onClick={onClose} className="p-1 text-text-light hover:text-text rounded-lg">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {errorMsg && (
            <div className="p-3 bg-danger/10 border border-danger/20 rounded-lg text-sm text-danger">
              {errorMsg}
            </div>
          )}

          {loadingData ? (
            <div className="py-8 text-center text-text-light text-sm">Loading member directory & book inventory...</div>
          ) : (
            <>
              <div>
                <label className="block text-sm font-medium mb-1 flex items-center gap-1.5">
                  <UserIcon className="w-4 h-4 text-warning" /> Select Target Member *
                </label>
                <select
                  value={selectedUserId}
                  onChange={(e) => setSelectedUserId(Number(e.target.value))}
                  className="form-control form-select"
                >
                  {activeUsers.length === 0 ? (
                    <option value="">No active members available</option>
                  ) : (
                    activeUsers.map(u => (
                      <option key={u.id} value={u.id}>
                        {u.name} ({u.email}) — Role: {u.role}
                      </option>
                    ))
                  )}
                </select>
                {users.filter(u => !u.isActive).length > 0 && (
                  <p className="text-xs text-warning mt-1">
                    {users.filter(u => !u.isActive).length} deactivated user(s) excluded from selection
                  </p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium mb-1 flex items-center gap-1.5">
                  <BookOpen className="w-4 h-4 text-warning" /> Select Available Book *
                </label>
                <select
                  value={selectedBookId}
                  onChange={(e) => setSelectedBookId(Number(e.target.value))}
                  className="form-control form-select"
                >
                  {books.length === 0 ? (
                    <option value="">No books currently available in stock</option>
                  ) : (
                    books.map(b => (
                      <option key={b.id} value={b.id}>
                        {b.title} ({b.availableCopies} available)
                      </option>
                    ))
                  )}
                </select>
              </div>

              {/* Auto Period Summary */}
              <div className="bg-background border border-border rounded-lg p-4 text-xs space-y-2">
                <span className="text-text-light font-medium uppercase tracking-wider block">Transactional Terms</span>
                <div className="flex justify-between text-text-light">
                  <span className="flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5 text-secondary" /> Issue Date:
                  </span>
                  <span className="font-mono font-bold">{todayStr}</span>
                </div>
                <div className="flex justify-between text-text-light">
                  <span className="flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5 text-warning" /> Due Date (14 Days):
                  </span>
                  <span className="font-mono font-bold text-warning">{dueDateStr}</span>
                </div>
              </div>
            </>
          )}

          <div className="pt-4 flex items-center justify-end gap-3 border-t border-border">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-surface hover:bg-surface-hover text-text-light rounded-lg text-sm font-medium"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting || books.length === 0 || activeUsers.length === 0}
              className="px-5 py-2 bg-warning hover:bg-warning-hover text-white rounded-lg text-sm font-bold disabled:opacity-50"
            >
              {submitting ? "Processing Transaction..." : "Confirm & Issue Book"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};