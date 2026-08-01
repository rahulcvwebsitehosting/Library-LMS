import React, { useState, useEffect, useCallback } from "react";
import { Search, Plus, Edit2, Trash2, BookMarked, ChevronLeft, ChevronRight, Filter } from "lucide-react";
import { Book, Role, AuthState } from "../types";

interface BookCatalogProps { auth: AuthState; onOpenAddModal: () => void; onOpenEditModal: (book: Book) => void; onIssueBookForMember: (bookId: number) => Promise<void>; onDeleteBook: (bookId: number) => Promise<void>; refreshTrigger: number; }

const SAMPLE_BOOKS: Book[] = [
  { id: 1, title: "Designing Data-Intensive Applications", author: "Martin Kleppmann", isbn: "978-1449373320", genre: "System Design", publicationYear: 2017, totalCopies: 5, availableCopies: 3 },
  { id: 2, title: "Clean Architecture", author: "Robert C. Martin", isbn: "978-0134494166", genre: "Software Engineering", publicationYear: 2017, totalCopies: 4, availableCopies: 2 },
  { id: 3, title: "The Pragmatic Programmer", author: "David Thomas", isbn: "978-0135957059", genre: "Programming", publicationYear: 2019, totalCopies: 6, availableCopies: 4 },
  { id: 4, title: "Structure and Interpretation of Computer Programs", author: "Harold Abelson", isbn: "978-0262510875", genre: "Computer Science", publicationYear: 1996, totalCopies: 3, availableCopies: 1 },
  { id: 5, title: "Domain-Driven Design", author: "Eric Evans", isbn: "978-0321125217", genre: "Software Engineering", publicationYear: 2003, totalCopies: 3, availableCopies: 0 },
  { id: 6, title: "Computer Networks", author: "Andrew Tanenbaum", isbn: "978-0132126953", genre: "System Design", publicationYear: 2010, totalCopies: 4, availableCopies: 2 },
  { id: 7, title: "Introduction to Algorithms", author: "Thomas Cormen", isbn: "978-0262033848", genre: "Computer Science", publicationYear: 2009, totalCopies: 5, availableCopies: 3 },
  { id: 8, title: "Database System Concepts", author: "Abraham Silberschatz", isbn: "978-0078022159", genre: "Database Systems", publicationYear: 2010, totalCopies: 4, availableCopies: 2 },
  { id: 9, title: "Cracking the Coding Interview", author: "Gayle McDowell", isbn: "978-0984782857", genre: "Programming", publicationYear: 2015, totalCopies: 6, availableCopies: 5 },
  { id: 10, title: "The Mythical Man-Month", author: "Fred Brooks", isbn: "978-0201835953", genre: "Software Engineering", publicationYear: 1995, totalCopies: 3, availableCopies: 1 },
  { id: 11, title: "Refactoring", author: "Martin Fowler", isbn: "978-0134757599", genre: "Software Engineering", publicationYear: 2018, totalCopies: 4, availableCopies: 3 },
  { id: 12, title: "Code: The Hidden Language", author: "Charles Petzold", isbn: "978-0735611313", genre: "Computer Science", publicationYear: 2000, totalCopies: 3, availableCopies: 2 },
];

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
      if (!res.ok) throw new Error("Backend unavailable");
      const data = await res.json();
      setBooks(data.content || []); setTotalPages(data.totalPages || 1); setTotalElements(data.totalElements || 0);
    } catch {
      // No backend — filter sample books client-side
      let filtered = SAMPLE_BOOKS;
      if (search) {
        const q = search.toLowerCase();
        filtered = filtered.filter(b =>
          b.title.toLowerCase().includes(q) ||
          b.author.toLowerCase().includes(q) ||
          b.isbn.includes(q)
        );
      }
      if (selectedGenre !== "ALL") {
        filtered = filtered.filter(b => b.genre === selectedGenre);
      }
      setBooks(filtered);
      setTotalPages(1);
      setTotalElements(filtered.length);
      setErrorMsg(null);
    }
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
    if (confirm(`Remove "${title}" from the collection?`)) { try { await onDeleteBook(bookId); await fetchBooks(); } catch (err: any) { alert(err.message); } }
  };

  const genres = ["ALL", "Software Engineering", "Computer Science", "Architecture", "Programming", "System Design", "Database Systems", "Cybersecurity", "Machine Learning", "Web Development", "Data Science"];
  const displayedBooks = onlyAvailable ? books.filter(b => b.availableCopies > 0) : books;

  return (
    <div className="space-y-10 animate-fade-in">

      {/* Top bar */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6">
        <div>
          <h1 className="page-title">Library Catalog</h1>
          <p className="page-subtitle">{totalElements} titles in the collection</p>
        </div>
        {auth.user?.role === Role.ADMIN && (
          <button onClick={onOpenAddModal} className="btn btn-primary">
            <span className="flex items-center gap-2">
              <Plus className="w-3.5 h-3.5" strokeWidth={1.5} />
              Add Book
            </span>
          </button>
        )}
      </div>

      {/* Filters */}
      <div className="card">
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-6 items-end">
          <div className="sm:col-span-5">
            <div className="relative">
              <Search className="absolute left-0 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-tertiary)] pointer-events-none" strokeWidth={1.5} />
              <input type="text" placeholder="Search by title, author, or ISBN..." value={search}
                onChange={(e) => { setSearch(e.target.value); setPage(0); }}
                className="input-field pl-7" style={{ borderBottom: "1px solid var(--border-strong)" }} />
            </div>
          </div>
          <div className="sm:col-span-3">
            <div className="relative">
              <Filter className="absolute left-0 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-tertiary)] pointer-events-none" strokeWidth={1.5} />
              <select value={selectedGenre} onChange={(e) => { setSelectedGenre(e.target.value); setPage(0); }} className="select-field pl-7">
                {genres.map(g => <option key={g} value={g}>{g === "ALL" ? "All Genres" : g}</option>)}
              </select>
            </div>
          </div>
          <div className="sm:col-span-2">
            <select value={sortBy} onChange={(e) => setSortBy(e.target.value)} className="select-field">
              <option value="title">Sort: Title</option>
              <option value="author">Sort: Author</option>
              <option value="year">Sort: Year</option>
            </select>
          </div>
          <div className="sm:col-span-2 flex items-center gap-2">
            <label className="flex items-center gap-2 cursor-pointer text-xs tracking-[0.12em] uppercase font-medium text-[var(--text-secondary)] select-none" style={{ fontFamily: "var(--font-body)" }}>
              <input type="checkbox" checked={onlyAvailable} onChange={(e) => setOnlyAvailable(e.target.checked)} className="accent-[var(--accent)]" />
              Available
            </label>
          </div>
        </div>
      </div>

      {/* Book Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.from({ length: 9 }).map((_, i) => (<div key={i} className="skeleton h-64" />))}
        </div>
      ) : errorMsg ? (
        <div className="p-12 text-center"><p className="text-sm text-[var(--text-secondary)]" style={{ fontFamily: "var(--font-body)" }}>{errorMsg}</p></div>
      ) : displayedBooks.length === 0 ? (
        <div className="empty-state">
          <BookMarked className="w-16 h-16 empty-state-icon mx-auto" strokeWidth={1} />
          <p className="text-sm font-medium text-[var(--text-secondary)] mt-4" style={{ fontFamily: "var(--font-body)" }}>No books found</p>
          <p className="text-xs text-[var(--text-tertiary)] mt-1 tracking-[0.04em] uppercase" style={{ fontFamily: "var(--font-body)" }}>Adjust your search filters</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {displayedBooks.map(book => {
            const isAvailable = book.availableCopies > 0;
            const percentage = Math.round((book.availableCopies / book.totalCopies) * 100);
            return (
              <div key={book.id} className="group card flex flex-col justify-between transition-all duration-700 hover:shadow-[0_8px_24px_rgba(0,0,0,0.06)] hover:bg-[var(--bg)]">
                <div>
                  <div className="flex items-start justify-between gap-2 mb-4">
                    <span className="genre-tag" style={{ background: "rgba(212,175,55,0.08)", color: "var(--text-secondary)" }}>
                      {book.genre}
                    </span>
                    {book.publicationYear && (
                      <span className="text-xs text-[var(--text-tertiary)] tracking-[0.08em]" style={{ fontFamily: "var(--font-body)" }}>
                        {book.publicationYear}
                      </span>
                    )}
                  </div>
                  <h3 className="text-lg font-normal leading-tight tracking-tight line-clamp-2" style={{ fontFamily: "var(--font-heading)" }}>
                    {book.title}
                  </h3>
                  <p className="text-xs text-[var(--text-secondary)] mt-1.5 tracking-[0.04em] uppercase" style={{ fontFamily: "var(--font-body)" }}>
                    {book.author}
                  </p>
                  <p className="text-[11px] text-[var(--text-tertiary)] mt-1 tracking-wider" style={{ fontFamily: "var(--font-body)" }}>
                    {book.isbn}
                  </p>
                </div>

                <div className="mt-5 pt-5 border-t border-[var(--border)] space-y-4">
                  <div>
                    <div className="flex justify-between items-center text-[10px] mb-2">
                      <span className="text-[var(--text-tertiary)] uppercase tracking-[0.2em] font-medium" style={{ fontFamily: "var(--font-body)" }}>Stock</span>
                      <span className={`font-semibold tracking-wider ${isAvailable ? "text-[var(--color-success)]" : "text-[var(--color-danger)]"}`} style={{ fontFamily: "var(--font-body)" }}>
                        {book.availableCopies}/{book.totalCopies}
                      </span>
                    </div>
                    <div className="progress-bar">
                      <div className="progress-fill" style={{ width: `${percentage}%`, background: percentage > 50 ? "#2d6a4f" : percentage > 0 ? "#b8860b" : "#c0392b" }} />
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    {auth.user?.role === Role.ADMIN ? (
                      <>
                        <button onClick={() => handleBorrow(book.id)} disabled={!isAvailable || borrowingId === book.id}
                          className="flex-1 py-2.5 text-xs tracking-[0.15em] uppercase font-medium transition-all duration-500 disabled:opacity-30 border border-[var(--border)] text-[var(--text-secondary)] hover:text-[var(--text)] hover:border-[var(--text)]" style={{ fontFamily: "var(--font-body)" }}>
                          Issue
                        </button>
                        <button onClick={() => onOpenEditModal(book)}
                          className="p-2 border border-[var(--border)] text-[var(--text-tertiary)] hover:text-[var(--text)] hover:border-[var(--text-secondary)] transition-all duration-500">
                          <Edit2 className="w-3.5 h-3.5" strokeWidth={1.5} />
                        </button>
                        <button onClick={() => handleDelete(book.id, book.title)}
                          className="p-2 border border-[var(--border)] text-[var(--text-tertiary)] hover:text-[var(--color-danger)] hover:border-[var(--color-danger)] transition-all duration-500">
                          <Trash2 className="w-3.5 h-3.5" strokeWidth={1.5} />
                        </button>
                      </>
                    ) : (
                      <button onClick={() => handleBorrow(book.id)} disabled={!isAvailable || borrowingId === book.id}
                        className={`w-full py-2.5 text-xs tracking-[0.15em] uppercase font-medium transition-all duration-500 ${isAvailable ? "btn btn-primary" : "border border-[var(--border)] text-[var(--text-tertiary)] cursor-not-allowed"}`}>
                        <span className="flex items-center justify-center gap-2">
                          <BookMarked className="w-3.5 h-3.5" strokeWidth={1.5} />
                          {borrowingId === book.id ? "Issuing..." : isAvailable ? "Borrow" : "Unavailable"}
                        </span>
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
        <div className="flex items-center justify-center gap-6 pt-2">
          <button disabled={page === 0} onClick={() => setPage(p => Math.max(0, p - 1))}
            className="p-2 border border-[var(--border)] text-[var(--text-secondary)] hover:text-[var(--text)] hover:border-[var(--text)] transition-all duration-500 disabled:opacity-20">
            <ChevronLeft className="w-4 h-4" strokeWidth={1.5} />
          </button>
          <span className="text-xs font-medium text-[var(--text-secondary)] tracking-[0.12em] uppercase" style={{ fontFamily: "var(--font-body)" }}>
            Page {page + 1} of {totalPages}
          </span>
          <button disabled={page >= totalPages - 1} onClick={() => setPage(p => Math.min(totalPages - 1, p + 1))}
            className="p-2 border border-[var(--border)] text-[var(--text-secondary)] hover:text-[var(--text)] hover:border-[var(--text)] transition-all duration-500 disabled:opacity-20">
            <ChevronRight className="w-4 h-4" strokeWidth={1.5} />
          </button>
        </div>
      )}
    </div>
  );
};
