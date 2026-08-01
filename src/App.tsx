import React, { useState, useEffect, useCallback } from "react";
import { Header } from "./components/Header";
import { Sidebar } from "./components/Sidebar";
import { BookCatalog } from "./components/BookCatalog";
import { MemberDashboard } from "./components/MemberDashboard";
import { AdminBorrowManagement } from "./components/AdminBorrowManagement";
import { UserManagement } from "./components/UserManagement";
import { SpringBootCodeHub } from "./components/SpringBootCodeHub";
import { BookModal } from "./components/BookModal";
import { IssueBookModal } from "./components/IssueBookModal";
import { AuthModal } from "./components/AuthModal";
import { UserProfileModal } from "./components/UserProfileModal";
import { Toast } from "./components/Toast";
import { AuthState, Book, Role, Theme, AppState, User } from "./types";

const ThemeContext = React.createContext({ theme: 'light' as Theme, toggleTheme: () => {} });
export const useTheme = () => React.useContext(ThemeContext);

export default function App() {
  const [auth, setAuth] = useState<AuthState>({ token: localStorage.getItem("library_jwt_token"), user: null });
  const [activeTab, setActiveTab] = useState("catalog");
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const [appState, setAppState] = useState<AppState>({
    theme: (localStorage.getItem("theme") as Theme) || 'light',
    sidebarOpen: false
  });

  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isBookModalOpen, setIsBookModalOpen] = useState(false);
  const [isIssueModalOpen, setIsIssueModalOpen] = useState(false);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [bookToEdit, setBookToEdit] = useState<Book | null>(null);
  const [toast, setToast] = useState<{ message: string; type: "success" | "error" | "info" | "warning" } | null>(null);

  const showToast = useCallback((message: string, type: "success" | "error" | "info" | "warning" = "success") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  }, []);

  const toggleTheme = useCallback(() => {
    setAppState(prev => {
      const newTheme = prev.theme === 'light' ? 'dark' : 'light';
      localStorage.setItem("theme", newTheme);
      return { ...prev, theme: newTheme };
    });
  }, []);

  useEffect(() => {
    // Restore user from localStorage if no backend
    const storedToken = localStorage.getItem("library_jwt_token");
    const storedUser = localStorage.getItem("library_user_data");
    if (storedToken && storedUser && storedToken.startsWith("demo-")) {
      try {
        setAuth({ token: storedToken, user: JSON.parse(storedUser) });
      } catch { /* ignore */ }
      return;
    }
    if (storedToken) {
      fetch("/api/auth/me", { headers: { Authorization: `Bearer ${storedToken}` } })
        .then(res => res.ok ? res.json() : Promise.reject())
        .then(user => setAuth({ token: storedToken, user }))
        .catch(() => {
          // Backend unreachable — fall back to stored user
          if (storedUser) {
            try { setAuth({ token: storedToken, user: JSON.parse(storedUser) }); } catch { /* ignore */ }
          } else {
            localStorage.removeItem("library_jwt_token");
            localStorage.removeItem("library_user_data");
            setAuth({ token: null, user: null });
          }
        });
    }
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', appState.theme === 'dark');
  }, [appState.theme]);

  const handleLogout = useCallback(() => {
    localStorage.removeItem("library_jwt_token"); localStorage.removeItem("library_user_data");
    setAuth({ token: null, user: null }); setActiveTab("catalog"); showToast("Signed out successfully");
  }, [showToast]);

  const handleSaveBook = useCallback(async (bookData: Partial<Book>) => {
    if (!auth.token) throw new Error("Unauthorized");
    const isEdit = !!bookData.id;
    try {
      const res = await fetch(isEdit ? `/api/books/${bookData.id}` : "/api/books", {
        method: isEdit ? "PUT" : "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${auth.token}` },
        body: JSON.stringify(bookData)
      });
      if (!res.ok) throw new Error("Backend not available");
      const data = await res.json();
      showToast(isEdit ? "Book updated" : "Book added to collection");
      setRefreshTrigger(prev => prev + 1);
      return data;
    } catch {
      showToast("Backend not available — changes won't persist", "warning");
    }
  }, [auth.token, showToast]);

  const handleDeleteBook = useCallback(async (bookId: number) => {
    if (!auth.token) throw new Error("Unauthorized");
    try {
      const res = await fetch(`/api/books/${bookId}`, { method: "DELETE", headers: { Authorization: `Bearer ${auth.token}` } });
      if (!res.ok) throw new Error("Backend not available");
      showToast("Book removed from collection", "warning");
      setRefreshTrigger(prev => prev + 1);
    } catch {
      showToast("Backend not available — changes won't persist", "warning");
    }
  }, [auth.token, showToast]);

  const handleIssueBook = useCallback(async (userId: number, bookId: number) => {
    if (!auth.token) throw new Error("Unauthorized");
    try {
      const res = await fetch(`/api/borrow?userId=${userId}&bookId=${bookId}`, { method: "POST", headers: { Authorization: `Bearer ${auth.token}` } });
      if (!res.ok) throw new Error("Backend not available");
      const data = await res.json();
      showToast(`Book issued. Due: ${data.dueDate}`);
      setRefreshTrigger(prev => prev + 1);
      return data;
    } catch {
      showToast("Backend not available", "warning");
    }
  }, [auth.token, showToast]);

  const handleIssueBookForCurrentMember = useCallback(async (bookId: number) => {
    if (!auth.user) { setIsAuthModalOpen(true); throw new Error("Please sign in to borrow books."); }
    return await handleIssueBook(auth.user.id, bookId);
  }, [auth.user, handleIssueBook]);

  const handleReturnBook = useCallback(async (recordId: number) => {
    if (!auth.token) throw new Error("Unauthorized");
    try {
      const res = await fetch(`/api/borrow/return/${recordId}`, { method: "PUT", headers: { Authorization: `Bearer ${auth.token}` } });
      if (!res.ok) throw new Error("Backend not available");
      showToast("Book returned", "info");
      setRefreshTrigger(prev => prev + 1);
    } catch {
      showToast("Backend not available", "warning");
    }
  }, [auth.token, showToast]);

  const handleUpdateUser = useCallback(async (userData: Partial<User>) => {
    if (!auth.token) throw new Error("Unauthorized");
    try {
      const res = await fetch(`/api/users/${auth.user?.id}`, { method: "PUT", headers: { "Content-Type": "application/json", Authorization: `Bearer ${auth.token}` }, body: JSON.stringify(userData) });
      if (!res.ok) throw new Error("Backend not available");
      const data = await res.json();
      if (auth.user) { setAuth({ ...auth, user: { ...auth.user, ...data } }); localStorage.setItem("library_user_data", JSON.stringify({ ...auth.user, ...data })); }
      showToast("Profile updated");
    } catch {
      // Local-only update
      if (auth.user) {
        const updated = { ...auth.user, ...userData };
        setAuth({ ...auth, user: updated as any });
        localStorage.setItem("library_user_data", JSON.stringify(updated));
        showToast("Profile updated (local only)", "info");
      }
    }
  }, [auth, showToast]);

  const toggleSidebar = useCallback(() => { setAppState(prev => ({ ...prev, sidebarOpen: !prev.sidebarOpen })); }, []);

  return (
    <ThemeContext.Provider value={{ theme: appState.theme, toggleTheme }}>
      {/* CSS grid layout — sidebar + content, no overlap possible */}
      <div className="app-grid">
        {/* Desktop sidebar */}
        <Sidebar auth={auth} activeTab={activeTab} setActiveTab={setActiveTab} isOpen={true} onClose={() => {}} variant="desktop" />

        {/* Main column */}
        <div style={{ display: "flex", flexDirection: "column", minWidth: 0, minHeight: "100vh" }}>
          <Header auth={auth} onOpenAuthModal={() => setIsAuthModalOpen(true)} onLogout={handleLogout} onOpenProfile={() => setIsProfileModalOpen(true)} onToggleSidebar={toggleSidebar} onToggleTheme={toggleTheme} theme={appState.theme} />
          <main style={{ flex: 1, overflowY: "auto", background: "var(--bg)" }}>
            <div style={{ maxWidth: "1280px", margin: "0 auto", padding: "2rem 1.5rem" }} className="md:py-12 md:px-10">
              {activeTab === "catalog" && <BookCatalog auth={auth} onOpenAddModal={() => { setBookToEdit(null); setIsBookModalOpen(true); }} onOpenEditModal={(book) => { setBookToEdit(book); setIsBookModalOpen(true); }} onIssueBookForMember={handleIssueBookForCurrentMember} onDeleteBook={handleDeleteBook} refreshTrigger={refreshTrigger} />}
              {activeTab === "my-loans" && auth.user && <MemberDashboard auth={auth} onReturnBook={handleReturnBook} refreshTrigger={refreshTrigger} />}
              {activeTab === "admin-borrows" && auth.user?.role === Role.ADMIN && <AdminBorrowManagement auth={auth} onOpenIssueModal={() => setIsIssueModalOpen(true)} onReturnBook={handleReturnBook} refreshTrigger={refreshTrigger} />}
              {activeTab === "users" && auth.user?.role === Role.ADMIN && <UserManagement auth={auth} refreshTrigger={refreshTrigger} />}
              {activeTab === "java-code" && <SpringBootCodeHub />}
            </div>
          </main>
        </div>

        {/* Mobile sidebar overlay */}
        {appState.sidebarOpen && <Sidebar auth={auth} activeTab={activeTab} setActiveTab={setActiveTab} isOpen={appState.sidebarOpen} onClose={toggleSidebar} variant="mobile" />}
      </div>

      {/* Noise overlay — fixed, pointer-events none, z-index 0 so it's below everything */}
      <div
        style={{
          position: "fixed",
          inset: 0,
          zIndex: 0,
          pointerEvents: "none",
          opacity: 0.012,
          backgroundImage: "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)' opacity='1'/%3E%3C/svg%3E\")",
          backgroundRepeat: "repeat",
          backgroundSize: "256px 256px"
        }}
      />

      {toast && <Toast message={toast.message} type={toast.type} />}
      <AuthModal isOpen={isAuthModalOpen} onClose={() => setIsAuthModalOpen(false)} onLoginSuccess={(newAuth) => { setAuth(newAuth); showToast(`Welcome, ${newAuth.user?.name}`); }} />
      <BookModal isOpen={isBookModalOpen} onClose={() => { setIsBookModalOpen(false); setBookToEdit(null); }} bookToEdit={bookToEdit} onSaveBook={handleSaveBook} />
      <IssueBookModal isOpen={isIssueModalOpen} onClose={() => setIsIssueModalOpen(false)} auth={auth} onIssueBook={handleIssueBook} />
      <UserProfileModal isOpen={isProfileModalOpen} onClose={() => setIsProfileModalOpen(false)} auth={auth} onUpdateUser={handleUpdateUser} />
    </ThemeContext.Provider>
  );
}
