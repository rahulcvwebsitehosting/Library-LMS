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
import { AuthState, Book, Role, Theme, AppState } from "./types";
import { Moon, Sun, Menu, X } from "lucide-react";

// Theme context
const ThemeContext = React.createContext({
  theme: 'light' as Theme,
  toggleTheme: () => {}
});

export const useTheme = () => React.useContext(ThemeContext);

export default function App() {
  const [auth, setAuth] = useState<AuthState>({
    token: localStorage.getItem("library_jwt_token"),
    user: null
  });

  const [activeTab, setActiveTab] = useState("catalog");
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const [appState, setAppState] = useState<AppState>({
    theme: (localStorage.getItem("theme") as Theme) || 'light',
    sidebarOpen: false
  });

  // Modal States
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isBookModalOpen, setIsBookModalOpen] = useState(false);
  const [isIssueModalOpen, setIsIssueModalOpen] = useState(false);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [bookToEdit, setBookToEdit] = useState<Book | null>(null);

  // Toast Notification System
  const [toast, setToast] = useState<{ message: string; type: "success" | "error" | "info" | "warning" } | null>(null);

  const showToast = useCallback((message: string, type: "success" | "error" | "info" | "warning" = "success") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  }, []);

  // Theme management
  const toggleTheme = useCallback(() => {
    setAppState(prev => {
      const newTheme = prev.theme === 'light' ? 'dark' : 'light';
      localStorage.setItem("theme", newTheme);
      return { ...prev, theme: newTheme };
    });
  }, []);

  // Restore session from JWT
  useEffect(() => {
    const storedToken = localStorage.getItem("library_jwt_token");
    if (storedToken) {
      fetch("/api/auth/me", {
        headers: { Authorization: `Bearer ${storedToken}` }
      })
        .then(res => {
          if (res.ok) return res.json();
          throw new Error("Token expired");
        })
        .then(user => {
          setAuth({ token: storedToken, user });
        })
        .catch(() => {
          localStorage.removeItem("library_jwt_token");
          localStorage.removeItem("library_user_data");
          setAuth({ token: null, user: null });
        });
    }
  }, []);

  // Apply theme to document
  useEffect(() => {
    document.documentElement.classList.toggle('dark', appState.theme === 'dark');
  }, [appState.theme]);

  const handleLogout = useCallback(() => {
    localStorage.removeItem("library_jwt_token");
    localStorage.removeItem("library_user_data");
    setAuth({ token: null, user: null });
    setActiveTab("catalog");
    showToast("Signed out successfully");
  }, [showToast]);

  const handleSaveBook = useCallback(async (bookData: Partial<Book>) => {
    if (!auth.token) throw new Error("Unauthorized: Sign in required");
    const isEdit = !!bookData.id;
    const url = isEdit ? `/api/books/${bookData.id}` : "/api/books";
    const method = isEdit ? "PUT" : "POST";

    const res = await fetch(url, {
      method,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${auth.token}`
      },
      body: JSON.stringify(bookData)
    });

    const data = await res.json();
    if (!res.ok) throw new Error(data.message || "Failed to save book");

    showToast(isEdit ? "Book updated successfully!" : "New book added to catalog!");
    setRefreshTrigger(prev => prev + 1);
    return data;
  }, [auth.token, showToast]);

  const handleDeleteBook = useCallback(async (bookId: number) => {
    if (!auth.token) throw new Error("Unauthorized: Sign in required");
    const res = await fetch(`/api/books/${bookId}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${auth.token}` }
    });

    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      throw new Error(data.message || "Failed to delete book");
    }

    showToast("Book deleted successfully!");
    setRefreshTrigger(prev => prev + 1);
  }, [auth.token, showToast]);

  const handleIssueBook = useCallback(async (userId: number, bookId: number) => {
    if (!auth.token) throw new Error("Unauthorized: Sign in required");
    const res = await fetch(`/api/borrow?userId=${userId}&bookId=${bookId}`, {
      method: "POST",
      headers: { Authorization: `Bearer ${auth.token}` }
    });

    const data = await res.json();
    if (!res.ok) throw new Error(data.message || "Failed to issue book");

    showToast(`Book issued! Due date: ${data.dueDate}`);
    setRefreshTrigger(prev => prev + 1);
    return data;
  }, [auth.token, showToast]);

  const handleIssueBookForCurrentMember = useCallback(async (bookId: number) => {
    if (!auth.user) {
      setIsAuthModalOpen(true);
      throw new Error("Please sign in to borrow books.");
    }
    return await handleIssueBook(auth.user.id, bookId);
  }, [auth.user, handleIssueBook]);

  const handleReturnBook = useCallback(async (recordId: number) => {
    if (!auth.token) throw new Error("Unauthorized: Sign in required");
    const res = await fetch(`/api/borrow/return/${recordId}`, {
      method: "PUT",
      headers: { Authorization: `Bearer ${auth.token}` }
    });

    const data = await res.json();
    if (!res.ok) throw new Error(data.message || "Failed to return book");

    showToast("Book returned successfully!");
    setRefreshTrigger(prev => prev + 1);
    return data;
  }, [auth.token, showToast]);

  const handleUpdateUser = useCallback(async (userData: Partial<User>) => {
    if (!auth.token) throw new Error("Unauthorized: Sign in required");
    const res = await fetch(`/api/users/${auth.user?.id}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${auth.token}`
      },
      body: JSON.stringify(userData)
    });

    const data = await res.json();
    if (!res.ok) throw new Error(data.message || "Failed to update profile");

    // Update local auth state
    if (auth.user) {
      setAuth({
        ...auth,
        user: { ...auth.user, ...data }
      });
      localStorage.setItem("library_user_data", JSON.stringify({ ...auth.user, ...data }));
    }

    showToast("Profile updated successfully!");
    return data;
  }, [auth, showToast]);

  const toggleSidebar = useCallback(() => {
    setAppState(prev => ({ ...prev, sidebarOpen: !prev.sidebarOpen }));
  }, []);

  return (
    <ThemeContext.Provider value={{ theme: appState.theme, toggleTheme }}>
      <div className={`min-h-screen flex flex-col ${appState.theme === 'dark' ? 'dark' : ''}`}>
        {/* Toast Notification */}
        {toast && <Toast message={toast.message} type={toast.type} />}

        {/* Mobile Menu Button */}
        <button
          onClick={toggleSidebar}
          className="fixed top-4 left-4 z-50 p-2 bg-surface hover:bg-surface-hover rounded-lg md:hidden"
        >
          {appState.sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>

        {/* Theme Toggle Button */}
        <button
          onClick={toggleTheme}
          className="fixed top-4 right-4 z-50 p-2 bg-surface hover:bg-surface-hover rounded-lg"
          title={appState.theme === 'light' ? "Switch to dark mode" : "Switch to light mode"}
        >
          {appState.theme === 'light' ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5" />}
        </button>

        <div className="flex flex-1">
          {/* Sidebar */}
          <Sidebar
            auth={auth}
            activeTab={activeTab}
            setActiveTab={setActiveTab}
            isOpen={appState.sidebarOpen}
            onClose={toggleSidebar}
          />

          {/* Main Content */}
          <div className="flex-1 flex flex-col">
            {/* Header */}
            <Header
              auth={auth}
              onOpenAuthModal={() => setIsAuthModalOpen(true)}
              onLogout={handleLogout}
              onOpenProfile={() => setIsProfileModalOpen(true)}
            />

            {/* Main Content Area */}
            <main className="flex-1 p-4 md:p-6">
              <div className="container mx-auto">
                {activeTab === "catalog" && (
                  <BookCatalog
                    auth={auth}
                    onOpenAddModal={() => {
                      setBookToEdit(null);
                      setIsBookModalOpen(true);
                    }}
                    onOpenEditModal={(book) => {
                      setBookToEdit(book);
                      setIsBookModalOpen(true);
                    }}
                    onIssueBookForMember={handleIssueBookForCurrentMember}
                    onDeleteBook={handleDeleteBook}
                    refreshTrigger={refreshTrigger}
                  />
                )}

                {activeTab === "my-loans" && auth.user && (
                  <MemberDashboard
                    auth={auth}
                    onReturnBook={handleReturnBook}
                    refreshTrigger={refreshTrigger}
                  />
                )}

                {activeTab === "admin-borrows" && auth.user?.role === Role.ADMIN && (
                  <AdminBorrowManagement
                    auth={auth}
                    onOpenIssueModal={() => setIsIssueModalOpen(true)}
                    onReturnBook={handleReturnBook}
                    refreshTrigger={refreshTrigger}
                  />
                )}

                {activeTab === "users" && auth.user?.role === Role.ADMIN && (
                  <UserManagement auth={auth} refreshTrigger={refreshTrigger} />
                )}

                {activeTab === "java-code" && <SpringBootCodeHub />}
              </div>
            </main>
          </div>
        </div>

        {/* Modals */}
        <AuthModal
          isOpen={isAuthModalOpen}
          onClose={() => setIsAuthModalOpen(false)}
          onLoginSuccess={(newAuth) => {
            setAuth(newAuth);
            showToast(`Welcome back, ${newAuth.user?.name}!`);
          }}
        />

        <BookModal
          isOpen={isBookModalOpen}
          onClose={() => {
            setIsBookModalOpen(false);
            setBookToEdit(null);
          }}
          bookToEdit={bookToEdit}
          onSaveBook={handleSaveBook}
        />

        <IssueBookModal
          isOpen={isIssueModalOpen}
          onClose={() => setIsIssueModalOpen(false)}
          auth={auth}
          onIssueBook={handleIssueBook}
        />

        <UserProfileModal
          isOpen={isProfileModalOpen}
          onClose={() => setIsProfileModalOpen(false)}
          auth={auth}
          onUpdateUser={handleUpdateUser}
        />
      </div>
    </ThemeContext.Provider>
  );
}