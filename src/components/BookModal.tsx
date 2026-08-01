import React, { useState, useEffect } from "react";
import { X, Save } from "lucide-react";
import { Book } from "../types";

interface BookModalProps { isOpen: boolean; onClose: () => void; bookToEdit?: Book | null; onSaveBook: (bookData: Partial<Book>) => Promise<void>; }

export const BookModal: React.FC<BookModalProps> = ({ isOpen, onClose, bookToEdit, onSaveBook }) => {
  const [title, setTitle] = useState("");
  const [author, setAuthor] = useState("");
  const [isbn, setIsbn] = useState("");
  const [genre, setGenre] = useState("Software Engineering");
  const [publicationYear, setPublicationYear] = useState("");
  const [totalCopies, setTotalCopies] = useState(3);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (bookToEdit) { setTitle(bookToEdit.title); setAuthor(bookToEdit.author); setIsbn(bookToEdit.isbn); setGenre(bookToEdit.genre); setPublicationYear(bookToEdit.publicationYear?.toString() || ""); setTotalCopies(bookToEdit.totalCopies); }
    else { setTitle(""); setAuthor(""); setIsbn(""); setGenre("Software Engineering"); setPublicationYear(""); setTotalCopies(3); }
    setErrorMsg(null);
  }, [bookToEdit, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault(); setErrorMsg(null); setSubmitting(true);
    try { await onSaveBook({ id: bookToEdit?.id, title, author, isbn, genre, publicationYear: publicationYear ? parseInt(publicationYear) : undefined, totalCopies: Number(totalCopies) }); onClose(); }
    catch (err: any) { setErrorMsg(err.message); }
    finally { setSubmitting(false); }
  };

  const genres = ["Software Engineering", "Computer Science", "Architecture", "Programming", "System Design", "Database Systems", "Cybersecurity", "Machine Learning", "Web Development", "Data Science"];

  return (
    <div className="modal-backdrop">
      <div className="modal-panel max-w-lg animate-slide-up">
        <div className="modal-header">
          <h2>{bookToEdit ? "Edit Book" : "Add New Book"}</h2>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-[var(--bg-tertiary)] text-[var(--text-secondary)] transition-colors"><X className="w-5 h-5" /></button>
        </div>

        <form onSubmit={handleSubmit} className="modal-body space-y-4">
          {errorMsg && <div className="p-3 rounded-lg text-sm font-medium text-red-700 bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-800">{errorMsg}</div>}

          <div>
            <label className="block text-xs font-semibold mb-1.5 text-[var(--text-secondary)] uppercase tracking-wider">Title</label>
            <input type="text" required value={title} onChange={e => setTitle(e.target.value)} placeholder="Designing Data-Intensive Applications" className="input-field" />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div><label className="block text-xs font-semibold mb-1.5 text-[var(--text-secondary)] uppercase tracking-wider">Author</label>
              <input type="text" required value={author} onChange={e => setAuthor(e.target.value)} placeholder="Martin Kleppmann" className="input-field" /></div>
            <div><label className="block text-xs font-semibold mb-1.5 text-[var(--text-secondary)] uppercase tracking-wider">ISBN</label>
              <input type="text" required disabled={!!bookToEdit} value={isbn} onChange={e => setIsbn(e.target.value)} placeholder="978-1449373320" className="input-field disabled:opacity-50" />
              {bookToEdit && <p className="text-[11px] text-[var(--text-tertiary)] mt-1 font-medium">ISBN is locked after creation</p>}</div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div><label className="block text-xs font-semibold mb-1.5 text-[var(--text-secondary)] uppercase tracking-wider">Genre</label>
              <select value={genre} onChange={e => setGenre(e.target.value)} className="select-field">
                {genres.map(g => <option key={g} value={g}>{g}</option>)}</select></div>
            <div><label className="block text-xs font-semibold mb-1.5 text-[var(--text-secondary)] uppercase tracking-wider">Publication Year</label>
              <input type="number" min={1000} max={new Date().getFullYear()} value={publicationYear} onChange={e => setPublicationYear(e.target.value)}
                placeholder="2022" className="input-field" /></div>
          </div>

          <div><label className="block text-xs font-semibold mb-1.5 text-[var(--text-secondary)] uppercase tracking-wider">Total Copies</label>
            <input type="number" min={1} max={100} required value={totalCopies} onChange={e => setTotalCopies(parseInt(e.target.value, 10) || 1)} className="input-field" /></div>

          <div className="modal-footer">
            <button type="button" onClick={onClose} className="btn btn-ghost">Cancel</button>
            <button type="submit" disabled={submitting} className="btn btn-primary">
              <Save className="w-4 h-4" />{submitting ? "Saving..." : bookToEdit ? "Update" : "Add Book"}</button>
          </div>
        </form>
      </div>
    </div>
  );
};
