export enum Role {
  ADMIN = "ADMIN",
  MEMBER = "MEMBER"
}

export enum BorrowStatus {
  BORROWED = "BORROWED",
  RETURNED = "RETURNED",
  OVERDUE = "OVERDUE"
}

export interface User {
  id: number;
  name: string;
  email: string;
  role: Role;
  createdAt?: string;
  isActive: boolean;
}

export interface AuthState {
  token: string | null;
  user: User | null;
}

export interface Book {
  id: number;
  title: string;
  author: string;
  isbn: string;
  genre: string;
  publicationYear?: number;
  totalCopies: number;
  availableCopies: number;
}

export interface BorrowRecordResponse {
  id: number;
  userId: number;
  userName: string;
  userEmail: string;
  bookId: number;
  bookTitle: string;
  bookAuthor: string;
  bookIsbn: string;
  issueDate: string;
  dueDate: string;
  returnDate: string | null;
  status: BorrowStatus;
}

export interface BookPageResponse {
  content: Book[];
  totalPages: number;
  totalElements: number;
  pageable: {
    pageNumber: number;
    pageSize: number;
  };
  last: boolean;
  first: boolean;
}

export interface JavaCodeFile {
  path: string;
  category: string;
}

export type Theme = 'light' | 'dark';

export interface AppState {
  theme: Theme;
  sidebarOpen: boolean;
}
