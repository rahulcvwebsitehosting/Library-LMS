import React, { useState, useEffect } from "react";
import { X, BookPlus, Edit3 } from "lucide-react";
import { Book } from "../types";

interface BookModalProps {
  isOpen: boolean;
  onClose: () => void;
  bookToEdit?: Book | null;
  onSaveBook: (bookData: Partial<Book>) => Promise<void>;
}

export const BookModal: React.FC<BookModalProps> = ({
  isOpen,
  onClose,
  bookToEdit,
  onSaveBook
}) => {
  const [title, setTitle] = useState("");
  const [author, setAuthor] = useState("");
  const [isbn, setIsbn] = useState("");
  const [genre, setGenre] = useState("Software Engineering");
  const [publicationYear, setPublicationYear] = useState("");
  const [totalCopies, setTotalCopies] = useState(3);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (bookToEdit) {
      setTitle(bookToEdit.title);
      setAuthor(bookToEdit.author);
      setIsbn(bookToEdit.isbn);
      setGenre(bookToEdit.genre);
      setPublicationYear(bookToEdit.publicationYear?.toString() || "");
      setTotalCopies(bookToEdit.totalCopies);
    } else {
      setTitle("");
      setAuthor("");
      setIsbn("");
      setGenre("Software Engineering");
      setPublicationYear("");
      setTotalCopies(3);
    }
    setErrorMsg(null);
  }, [bookToEdit, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSubmitting(true);
    try {
      await onSaveBook({
        id: bookToEdit?.id,
        title,
        author,
        isbn,
        genre,
        publicationYear: publicationYear ? parseInt(publicationYear) : undefined,
        totalCopies: Number(totalCopies)
      });
      onClose();
    } catch (err: any) {
      setErrorMsg(err.message || "Failed to save book");
    } finally {
      setSubmitting(false);
    }
  };

  const genres = [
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

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black bg-opacity-50">
      <div className="bg-surface rounded-lg w-full max-w-lg overflow-hidden shadow-2xl">
        {/* Header */}
        <div className="px-6 py-4 border-b border-border flex items-center justify-between">
          <h2 className="text-lg font-bold flex items-center gap-2">
            {bookToEdit ? (
              <>
                <Edit3 className="w-5 h-5 text-primary" />
                Edit Book Information
              </>
            ) : (
              <>
                <BookPlus className="w-5 h-5 text-secondary" />
                Add New Book to Library
              </>
            )}
          </h2>
          <button
            onClick={onClose}
            className="p-1 text-text-light hover:text-text rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {errorMsg && (
            <div className="p-3 bg-danger/10 border border-danger/20 rounded-lg text-sm text-danger">
              {errorMsg}
            </div>
          )}

          <div>
            <label className="block text-sm font-medium mb-1">Book Title *</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Designing Data-Intensive Applications"
              className="form-control"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium mb-1">Author *</label>
              <input
                type="text"
                required
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
                placeholder="e.g. Martin Kleppmann"
                className="form-control"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">ISBN Code *</label>
              <input
                type="text"
                required
                disabled={!!bookToEdit}
                value={isbn}
                onChange={(e) => setIsbn(e.target.value)}
                placeholder="e.g. 978-1449373320"
                className="form-control disabled:opacity-50"
              />
              {bookToEdit && (
                <p className="text-xs text-text-lighter mt-1">ISBN cannot be changed after creation</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium mb-1">Genre Category *</label>
              <select
                value={genre}
                onChange={(e) => setGenre(e.target.value)}
                className="form-control form-select"
              >
                {genres.map(g => (
                  <option key={g} value={g}>{g}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Publication Year</label>
              <input
                type="number"
                min={1000}
                max={new Date().getFullYear()}
                value={publicationYear}
                onChange={(e) => setPublicationYear(e.target.value)}
                placeholder="e.g. 2022"
                className="form-control"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Total Copies *</label>
            <input
              type="number"
              min={1}
              max={100}
              required
              value={totalCopies}
              onChange={(e) => setTotalCopies(parseInt(e.target.value, 10) || 1)}
              className="form-control"
            />
          </div>

          <div className="pt-4 flex items-center justify-end gap-3 border-t border-border">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-surface hover:bg-surface-hover text-text-light rounded-lg text-sm font-medium transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2 bg-primary hover:bg-primary-hover text-white rounded-lg text-sm font-semibold transition-all disabled:opacity-50"
            >
              {submitting ? "Saving..." : bookToEdit ? "Update Book" : "Save Book"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};