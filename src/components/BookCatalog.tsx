import React, { useState, useEffect, useCallback } from "react";
import { Search, Plus, Edit2, Trash2, BookMarked, ChevronLeft, ChevronRight, Filter, Calendar } from "lucide-react";
import { Book, Role, AuthState } from "../types";

interface BookCatalogProps { auth: AuthState; onOpenAddModal: () => void; onOpenEditModal: (book: Book) => void; onIssueBookForMember: (bookId: number) => Promise<void>; onDeleteBook: (bookId: number) => Promise<void>; refreshTrigger: number; }

export const BookCatalog: React.FC<BookCatalogProps> = ({ auth, onOpenAddModal, onOpenEditModal, onIssueBookForMember, onDeleteBook, refreshTrigger }) => {
  const [books, setBooks] = useState<Book[]>([]);
  const [search, setSearch] = useState("");
  const [selectedGenre, setSelectedGenre] = useState("ALL");
  const [sortBy, setSortBy] = useState("title");
  const [onlyAvailable, setOnlyAvailable] = useState(false);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [totalElements, setTotalElements] = useState(0);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [borrowingId, setBorrowingId] = useState<number | null>(null);

  const fetchBooks = useCallback(async () => {
    setLoading(true); setErrorMsg(null);
    try {
      const query = new URLSearchParams({ search, genre: selectedGenre, page: page.toString(), size: "9", sortBy });
      const res = await fetch(`/api/books?${query.toString()}`);
      if (!res.ok) throw new Error("Failed to fetch books");
      const data = await res.json();
      setBooks(data.content || []); setTotalPages(data.totalPages || 1); setTotalElements(data.totalElements || 0);
    } catch (err: any) { setErrorMsg(err.message); }
    finally { setLoading(false); }
  }, [search, selectedGenre, sortBy, page, refreshTrigger]);

  useEffect(() => { fetchBooks(); }, [fetchBooks]);

  const handleBorrow = async (bookId: number) => {
    if (!auth.user) { alert("Please sign in to borrow books."); return; }
    setBorrowingId(bookId);
    try { await onIssueBookForMember(bookId); await fetchBooks(); }
    catch (err: any) { alert(err.message); }
    finally { setBorrowingId(null); }
  };

  const handleDelete = async (bookId: number, title: string) => {
    if (confirm(`Delete "${title}"?`)) { try { await onDeleteBook(bookId); await fetchBooks(); } catch (err: any) { alert(err.message); } }
  };

  const genres = ["ALL", "Software Engineering", "Computer Science", "Architecture", "Programming", "System Design", "Database Systems", "Cybersecurity", "Machine Learning", "Web Development", "Data Science"];
  const displayedBooks = onlyAvailable ? books.filter(b => b.availableCopies > 0) : books;

  return (
    <div className="space-y-6 animate-fade-in">

      {/* Top bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="page-title">Library Catalog</h1>
          <p className="page-subtitle">{totalElements} titles in collection</p>
        </div>
        {auth.user?.role === Role.ADMIN && (
          <button onClick={onOpenAddModal} className="btn btn-primary"><Plus className="w-4 h-4" />Add Book</button>
        )}
      </div>

      {/* Filters */}
      <div className="card">
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
          <div className="sm:col-span-5 relative">
            <Search className="input-icon" />
            <input type="text" placeholder="Search by title, author, ISBN, or year..." value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(0); }}
              className="input-field pl-9" />
          </div>
          <div className="sm:col-span-3 relative">
            <Filter className="input-icon" />
            <select value={selectedGenre} onChange={(e) => { setSelectedGenre(e.target.value); setPage(0); }}
              className="select-field pl-9">
              {genres.map(g => <option key={g} value={g}>{g === "ALL" ? "All Genres" : g}</option>)}
            </select>
          </div>
          <div className="sm:col-span-2">
            <select value={sortBy} onChange={(e) => setSortBy(e.target.value)} className="select-field">
              <option value="title">Sort: Title</option>
              <option value="author">Sort: Author</option>
              <option value="year">Sort: Year</option>
            </select>
          </div>
          <div className="sm:col-span-2 flex items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--bg-secondary)] px-3">
            <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold select-none text-[var(--text-secondary)]">
              <input type="checkbox" checked={onlyAvailable} onChange={(e) => setOnlyAvailable(e.target.checked)} />
              Available only
            </label>
          </div>
        </div>
      </div>

      {/* Book Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {[1,2,3,4,5,6,7,8,9].map(i => (<div key={i} className="skeleton h-64" />))}
        </div>
      ) : errorMsg ? (
        <div className="card text-center text-sm text-red-500">{errorMsg}</div>
      ) : displayedBooks.length === 0 ? (
        <div className="empty-state rounded-xl border border-[var(--border)]">
          <BookMarked className="w-14 h-14 empty-state-icon mx-auto" />
          <p className="font-semibold text-[var(--text-secondary)]">No books found</p>
          <p className="text-sm text-[var(--text-tertiary)] mt-1">Try adjusting your search filters</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {displayedBooks.map(book => {
            const isAvailable = book.availableCopies > 0;
            const percentage = Math.round((book.availableCopies / book.totalCopies) * 100);
            return (
              <div key={book.id} className="card flex flex-col justify-between hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200">
                <div>
                  <div className="flex items-start justify-between gap-2 mb-3">
                    <span className="genre-tag" style={{background: "rgba(99,102,241,0.08)", color: "var(--color-primary)"}}>
                      {book.genre}
                    </span>
                    {book.publicationYear && (
                      <span className="text-xs text-[var(--text-tertiary)] flex items-center gap-1 shrink-0">
                        <Calendar className="w-3 h-3" />{book.publicationYear}
                      </span>
                    )}
                  </div>
                  <h3 className="font-bold text-sm leading-snug line-clamp-2 mb-1">{book.title}</h3>
                  <p className="text-xs text-[var(--text-secondary)]">by {book.author}</p>
                  <p className="text-[11px] text-[var(--text-tertiary)] mt-0.5 font-mono tracking-tight">ISBN: {book.isbn}</p>
                </div>

                <div className="mt-4 pt-4 border-t border-[var(--border)] space-y-3">
                  <div>
                    <div className="flex justify-between items-center text-[11px] mb-1.5">
                      <span className="text-[var(--text-secondary)] font-semibold uppercase tracking-wide">Stock</span>
                      <span className={`font-bold ${isAvailable ? "text-secondary" : "text-danger"}`}>
                        {book.availableCopies}/{book.totalCopies}
                      </span>
                    </div>
                    <div className="progress-bar">
                      <div className={`progress-fill ${percentage > 50 ? "bg-emerald-500" : percentage > 0 ? "bg-amber-500" : "bg-red-500"}`}
                        style={{width: `${percentage}%`}} />
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 pt-1">
                    {auth.user?.role === Role.ADMIN ? (
                      <>
                        <button onClick={() => handleBorrow(book.id)} disabled={!isAvailable || borrowingId === book.id}
                          className="flex-1 py-2 px-3 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-all duration-200 disabled:opacity-40"
                          style={{background: "rgba(99,102,241,0.08)", color: "var(--color-primary)"}}>
                          <BookMarked className="w-3.5 h-3.5" />Issue
                        </button>
                        <button onClick={() => onOpenEditModal(book)}
                          className="p-2 rounded-lg hover:bg-[var(--bg-tertiary)] text-[var(--text-secondary)] transition-colors border border-[var(--border)]">
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button onClick={() => handleDelete(book.id, book.title)}
                          className="p-2 rounded-lg hover:bg-red-50 dark:hover:bg-red-950/30 text-[var(--text-secondary)] hover:text-red-500 transition-colors border border-[var(--border)]">
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </>
                    ) : (
                      <button onClick={() => handleBorrow(book.id)} disabled={!isAvailable || borrowingId === book.id}
                        className={`w-full py-2.5 rounded-lg text-xs font-bold flex items-center justify-center gap-2 transition-all duration-200
                          ${isAvailable
                            ? "bg-gradient-to-r from-indigo-500 to-indigo-600 hover:from-indigo-600 hover:to-indigo-700 text-white shadow-md shadow-indigo-500/20 hover:shadow-lg hover:-translate-y-0.5"
                            : "border border-[var(--border)] bg-[var(--bg-secondary)] text-[var(--text-tertiary)] cursor-not-allowed"}`}>
                        <BookMarked className="w-3.5 h-3.5" />
                        {borrowingId === book.id ? "Issuing..." : isAvailable ? "Borrow (14 days)" : "Unavailable"}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-3">
          <button disabled={page === 0} onClick={() => setPage(p => Math.max(0, p - 1))}
            className="p-2 rounded-lg border border-[var(--border)] hover:bg-[var(--bg-tertiary)] disabled:opacity-30 transition-colors text-[var(--text-secondary)]">
            <ChevronLeft className="w-4 h-4" />
          </button>
          <span className="text-sm font-semibold text-[var(--text-secondary)]">Page {page + 1} of {totalPages}</span>
          <button disabled={page >= totalPages - 1} onClick={() => setPage(p => Math.min(totalPages - 1, p + 1))}
            className="p-2 rounded-lg border border-[var(--border)] hover:bg-[var(--bg-tertiary)] disabled:opacity-30 transition-colors text-[var(--text-secondary)]">
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
};
