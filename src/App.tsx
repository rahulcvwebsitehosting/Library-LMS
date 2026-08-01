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
    const storedToken = localStorage.getItem("library_jwt_token");
    if (storedToken) {
      fetch("/api/auth/me", { headers: { Authorization: `Bearer ${storedToken}` } })
        .then(res => res.ok ? res.json() : Promise.reject())
        .then(user => setAuth({ token: storedToken, user }))
        .catch(() => { localStorage.removeItem("library_jwt_token"); localStorage.removeItem("library_user_data"); setAuth({ token: null, user: null }); });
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
    const res = await fetch(isEdit ? `/api/books/${bookData.id}` : "/api/books", {
      method: isEdit ? "PUT" : "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${auth.token}` },
      body: JSON.stringify(bookData)
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || "Failed to save book");
    showToast(isEdit ? "Book updated" : "Book added to collection"); setRefreshTrigger(prev => prev + 1);
    return data;
  }, [auth.token, showToast]);

  const handleDeleteBook = useCallback(async (bookId: number) => {
    if (!auth.token) throw new Error("Unauthorized");
    const res = await fetch(`/api/books/${bookId}`, { method: "DELETE", headers: { Authorization: `Bearer ${auth.token}` } });
    if (!res.ok) { const data = await res.json().catch(() => ({})); throw new Error(data.message || "Failed to delete book"); }
    showToast("Book removed from collection", "warning"); setRefreshTrigger(prev => prev + 1);
  }, [auth.token, showToast]);

  const handleIssueBook = useCallback(async (userId: number, bookId: number) => {
    if (!auth.token) throw new Error("Unauthorized");
    const res = await fetch(`/api/borrow?userId=${userId}&bookId=${bookId}`, { method: "POST", headers: { Authorization: `Bearer ${auth.token}` } });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || "Failed to issue book");
    showToast(`Book issued. Due: ${data.dueDate}`); setRefreshTrigger(prev => prev + 1);
    return data;
  }, [auth.token, showToast]);

  const handleIssueBookForCurrentMember = useCallback(async (bookId: number) => {
    if (!auth.user) { setIsAuthModalOpen(true); throw new Error("Please sign in to borrow books."); }
    return await handleIssueBook(auth.user.id, bookId);
  }, [auth.user, handleIssueBook]);

  const handleReturnBook = useCallback(async (recordId: number) => {
    if (!auth.token) throw new Error("Unauthorized");
    const res = await fetch(`/api/borrow/return/${recordId}`, { method: "PUT", headers: { Authorization: `Bearer ${auth.token}` } });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || "Failed to return book");
    showToast("Book returned", "info"); setRefreshTrigger(prev => prev + 1);
    return data;
  }, [auth.token, showToast]);

  const handleUpdateUser = useCallback(async (userData: Partial<User>) => {
    if (!auth.token) throw new Error("Unauthorized");
    const res = await fetch(`/api/users/${auth.user?.id}`, { method: "PUT", headers: { "Content-Type": "application/json", Authorization: `Bearer ${auth.token}` }, body: JSON.stringify(userData) });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || "Failed to update profile");
    if (auth.user) { setAuth({ ...auth, user: { ...auth.user, ...data } }); localStorage.setItem("library_user_data", JSON.stringify({ ...auth.user, ...data })); }
    showToast("Profile updated"); return data;
  }, [auth, showToast]);

  const toggleSidebar = useCallback(() => { setAppState(prev => ({ ...prev, sidebarOpen: !prev.sidebarOpen })); }, []);

  return (
    <ThemeContext.Provider value={{ theme: appState.theme, toggleTheme }}>
      <div className="min-h-screen bg-[var(--bg)]">
        <div className="flex min-h-screen">
          <Sidebar auth={auth} activeTab={activeTab} setActiveTab={setActiveTab} isOpen={true} onClose={() => {}} variant="desktop" />
          {appState.sidebarOpen && <Sidebar auth={auth} activeTab={activeTab} setActiveTab={setActiveTab} isOpen={appState.sidebarOpen} onClose={toggleSidebar} variant="mobile" />}

          <div className="flex-1 flex flex-col min-w-0">
            <Header auth={auth} onOpenAuthModal={() => setIsAuthModalOpen(true)} onLogout={handleLogout} onOpenProfile={() => setIsProfileModalOpen(true)} onToggleSidebar={toggleSidebar} onToggleTheme={toggleTheme} theme={appState.theme} />

            <main className="flex-1 overflow-auto bg-[var(--bg)]">
              <div className="max-w-[1280px] mx-auto px-6 sm:px-8 md:px-10 lg:px-12 py-8 md:py-12">
                {activeTab === "catalog" && <BookCatalog auth={auth} onOpenAddModal={() => { setBookToEdit(null); setIsBookModalOpen(true); }} onOpenEditModal={(book) => { setBookToEdit(book); setIsBookModalOpen(true); }} onIssueBookForMember={handleIssueBookForCurrentMember} onDeleteBook={handleDeleteBook} refreshTrigger={refreshTrigger} />}
                {activeTab === "my-loans" && auth.user && <MemberDashboard auth={auth} onReturnBook={handleReturnBook} refreshTrigger={refreshTrigger} />}
                {activeTab === "admin-borrows" && auth.user?.role === Role.ADMIN && <AdminBorrowManagement auth={auth} onOpenIssueModal={() => setIsIssueModalOpen(true)} onReturnBook={handleReturnBook} refreshTrigger={refreshTrigger} />}
                {activeTab === "users" && auth.user?.role === Role.ADMIN && <UserManagement auth={auth} refreshTrigger={refreshTrigger} />}
                {activeTab === "java-code" && <SpringBootCodeHub />}
              </div>
            </main>
          </div>
        </div>

        <div className="noise-overlay" />
        {toast && <Toast message={toast.message} type={toast.type} />}
        <AuthModal isOpen={isAuthModalOpen} onClose={() => setIsAuthModalOpen(false)} onLoginSuccess={(newAuth) => { setAuth(newAuth); showToast(`Welcome, ${newAuth.user?.name}`); }} />
        <BookModal isOpen={isBookModalOpen} onClose={() => { setIsBookModalOpen(false); setBookToEdit(null); }} bookToEdit={bookToEdit} onSaveBook={handleSaveBook} />
        <IssueBookModal isOpen={isIssueModalOpen} onClose={() => setIsIssueModalOpen(false)} auth={auth} onIssueBook={handleIssueBook} />
        <UserProfileModal isOpen={isProfileModalOpen} onClose={() => setIsProfileModalOpen(false)} auth={auth} onUpdateUser={handleUpdateUser} />
      </div>
    </ThemeContext.Provider>
  );
}
