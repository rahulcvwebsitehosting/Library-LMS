import React, { useState, useEffect, useCallback } from "react";
import { Search, Plus, Edit2, Trash2, BookMarked, CheckCircle, XCircle, ChevronLeft, ChevronRight, Filter, Calendar } from "lucide-react";
import { Book, Role, AuthState } from "../types";

interface BookCatalogProps {
  auth: AuthState;
  onOpenAddModal: () => void;
  onOpenEditModal: (book: Book) => void;
  onIssueBookForMember: (bookId: number) => Promise<void>;
  onDeleteBook: (bookId: number) => Promise<void>;
  refreshTrigger: number;
}

export const BookCatalog: React.FC<BookCatalogProps> = ({
  auth,
  onOpenAddModal,
  onOpenEditModal,
  onIssueBookForMember,
  onDeleteBook,
  refreshTrigger
}) => {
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
    setLoading(true);
    setErrorMsg(null);
    try {
      const query = new URLSearchParams({
        search,
        genre: selectedGenre,
        page: page.toString(),
        size: "9",
        sortBy
      });
      const res = await fetch(`/api/books?${query.toString()}`);
      if (!res.ok) throw new Error("Failed to fetch books catalog");
      const data = await res.json();
      setBooks(data.content || []);
      setTotalPages(data.totalPages || 1);
      setTotalElements(data.totalElements || 0);
    } catch (err: any) {
      setErrorMsg(err.message);
    } finally {
      setLoading(false);
    }
  }, [search, selectedGenre, sortBy, page, refreshTrigger]);

  useEffect(() => {
    fetchBooks();
  }, [fetchBooks]);

  const handleBorrow = async (bookId: number) => {
    if (!auth.user) {
      alert("Please sign in as a Member or Admin to borrow books.");
      return;
    }
    setBorrowingId(bookId);
    try {
      await onIssueBookForMember(bookId);
      await fetchBooks();
    } catch (err: any) {
      alert(err.message || "Failed to borrow book");
    } finally {
      setBorrowingId(null);
    }
  };

  const handleDelete = async (bookId: number, title: string) => {
    if (confirm(`Are you sure you want to delete "${title}"?`)) {
      try {
        await onDeleteBook(bookId);
        await fetchBooks();
      } catch (err: any) {
        alert(err.message || "Failed to delete book");
      }
    }
  };

  const genres = [
    "ALL",
    "Software Engineering",
    "Computer Science",
    "Architecture",
    "Programming",
    "System Design",
    "Database Systems",
    "Cybersecurity",
    "Machine Learning",
    "Web Development",
    "Data Science"
  ];

  const displayedBooks = onlyAvailable ? books.filter(b => b.availableCopies > 0) : books;

  return (
    <div className="space-y-6">
      {/* Banner & Controls */}
      <div className="card">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold flex items-center gap-2">
              Library Catalog
              <span className="badge badge-primary text-xs px-2 py-1">
                {totalElements} Titles
              </span>
            </h1>
            <p className="text-sm text-text-light mt-1">
              Search, filter, and borrow books from the library collection.
            </p>
          </div>

            {auth.user?.role === Role.ADMIN && (
            <button
              onClick={onOpenAddModal}
              className="btn btn-primary px-4 py-2 text-sm self-start md:self-auto"
            >
              <Plus className="w-4 h-4" />
              Add Book
            </button>
          )}
        </div>

        {/* Filters */}
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 mt-6">
          {/* Search */}
          <div className="sm:col-span-5 relative">
            <Search className="w-4 h-4 absolute left-3.5 top-2.5 text-text-lighter" />
            <input
              type="text"
              placeholder="Search by title, author, ISBN, or year..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(0);
              }}
              className="form-control pl-10"
            />
          </div>

          {/* Genre */}
          <div className="sm:col-span-3 relative">
            <Filter className="w-4 h-4 absolute left-3.5 top-2.5 text-text-lighter" />
            <select
              value={selectedGenre}
              onChange={(e) => {
                setSelectedGenre(e.target.value);
                setPage(0);
              }}
              className="form-control form-select pl-10"
            >
              {genres.map(g => (
                <option key={g} value={g}>{g === "ALL" ? "All Genres" : g}</option>
              ))}
            </select>
          </div>

          {/* Sort */}
          <div className="sm:col-span-2">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="form-control"
            >
              <option value="title">Sort: Title</option>
              <option value="author">Sort: Author</option>
              <option value="year">Sort: Year</option>
            </select>
          </div>

          {/* Available Toggle */}
          <div className="sm:col-span-2 flex items-center justify-center bg-background border border-border rounded-lg px-3 py-2 text-xs">
            <label className="flex items-center gap-2 cursor-pointer text-xs font-medium select-none">
              <input
                type="checkbox"
                checked={onlyAvailable}
                onChange={(e) => setOnlyAvailable(e.target.checked)}
                className="rounded bg-background border-border text-primary focus:ring-primary"
              />
              Available Only
            </label>
          </div>
        </div>
      </div>

      {/* Book Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6, 7, 8, 9].map(i => (
            <div key={i} className="h-64 bg-surface animate-pulse rounded-lg p-5"></div>
          ))}
        </div>
      ) : errorMsg ? (
        <div className="card text-center text-danger text-sm">
          {errorMsg}
        </div>
      ) : displayedBooks.length === 0 ? (
        <div className="card text-center">
          <BookMarked className="w-16 h-16 text-text-lighter mx-auto mb-4 opacity-50" />
          <h3 className="text-lg font-semibold">No books found</h3>
          <p className="text-sm text-text-light mt-1">Try adjusting your search or filter settings.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {displayedBooks.map((book) => {
            const isAvailable = book.availableCopies > 0;
            const percentage = Math.round((book.availableCopies / book.totalCopies) * 100);

            return (
              <div
                key={book.id}
                className="card flex flex-col justify-between hover:shadow-md transition-all"
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-3">
                    <span className="badge badge-primary text-xs">
                      {book.genre}
                    </span>
                    {book.publicationYear && (
                      <span className="text-xs text-text-lighter flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        {book.publicationYear}
                      </span>
                    )}
                  </div>

                  <h3 className="font-bold text-base leading-tight line-clamp-2">
                    {book.title}
                  </h3>

                  <p className="text-sm text-text-light mt-1 font-medium">
                    by {book.author}
                  </p>

                  <p className="text-xs text-text-lighter mt-1 font-mono">
                    ISBN: {book.isbn}
                  </p>
                </div>

                <div className="mt-5 pt-4 border-t border-border space-y-3">
                  {/* Stock Indicator */}
                  <div>
                    <div className="flex justify-between items-center text-xs mb-1.5">
                      <span className="text-text-light flex items-center gap-1 font-medium">
                        {isAvailable ? (
                          <CheckCircle className="w-3.5 h-3.5 text-secondary" />
                        ) : (
                          <XCircle className="w-3.5 h-3.5 text-danger" />
                        )}
                        Stock
                      </span>
                      <span className={`font-semibold ${isAvailable ? "text-secondary" : "text-danger"}`}>
                        {book.availableCopies} / {book.totalCopies}
                      </span>
                    </div>

                    <div className="w-full bg-background rounded-full h-2 overflow-hidden border border-border">
                      <div
                        className={`h-full transition-all duration-500 rounded-full ${
                          percentage > 50 ? "bg-secondary" : percentage > 0 ? "bg-warning" : "bg-danger"
                        }`}
                        style={{ width: `${percentage}%` }}
                      ></div>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center justify-between gap-2 pt-1">
                    {auth.user?.role === Role.ADMIN ? (
                      <div className="flex items-center gap-2 w-full">
                        <button
                          onClick={() => handleBorrow(book.id)}
                          disabled={!isAvailable || borrowingId === book.id}
                          className="flex-1 py-2 px-3 bg-primary-20 hover:bg-primary-30 text-primary font-medium text-xs rounded-lg border border-primary-30 transition-all flex items-center justify-center gap-1.5 disabled:opacity-50"
                        >
                          <BookMarked className="w-3.5 h-3.5" />
                          Issue Book
                        </button>
                        <button
                          onClick={() => onOpenEditModal(book)}
                          className="p-2 bg-surface hover:bg-surface-hover rounded-lg transition-colors border border-border"
                          title="Edit Book"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(book.id, book.title)}
                          className="p-2 bg-danger-20 hover:bg-danger-30 text-danger rounded-lg transition-colors border border-danger-30"
                          title="Delete Book"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={() => handleBorrow(book.id)}
                        disabled={!isAvailable || borrowingId === book.id}
                        className={`w-full py-2.5 px-4 rounded-lg text-xs font-semibold flex items-center justify-center gap-2 transition-all ${
                          isAvailable
                            ? "bg-primary hover:bg-primary-hover text-white"
                            : "bg-surface text-text-lighter cursor-not-allowed border border-border"
                        }`}
                      >
                        <BookMarked className="w-4 h-4" />
                        {borrowingId === book.id
                          ? "Issuing..."
                          : isAvailable
                          ? "Borrow Book (14 Days)"
                          : "Out of Stock"}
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
        <div className="card flex items-center justify-between text-sm">
          <p className="text-text-light text-xs">
            Page <span className="font-semibold">{page + 1}</span> of{" "}
            <span className="font-semibold">{totalPages}</span>
          </p>

          <div className="flex items-center gap-2">
            <button
              disabled={page === 0}
              onClick={() => setPage(p => Math.max(0, p - 1))}
              className="p-2 bg-surface hover:bg-surface-hover rounded-lg disabled:opacity-40 transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="text-xs font-medium px-2">
              {page + 1} / {totalPages}
            </span>
            <button
              disabled={page >= totalPages - 1}
              onClick={() => setPage(p => Math.min(totalPages - 1, p + 1))}
              className="p-2 bg-surface hover:bg-surface-hover rounded-lg disabled:opacity-40 transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};