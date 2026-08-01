import express from "express";
import path from "path";
import fs from "fs";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import { createServer as createViteServer } from "vite";

const JWT_SECRET = process.env.JWT_SECRET || "404E635266556A586E3272357538782F413F4428472B4B6250645367566B5970";
const PORT = Number(process.env.PORT) || 3000;
const JWT_EXPIRATION = "1d";
const BORROW_PERIOD_DAYS = 14;

// --- IN-MEMORY DATABASE SIMULATION MATCHING PRD SCHEMA ---
enum Role {
  ADMIN = "ADMIN",
  MEMBER = "MEMBER"
}

enum BorrowStatus {
  BORROWED = "BORROWED",
  RETURNED = "RETURNED",
  OVERDUE = "OVERDUE"
}

interface User {
  id: number;
  name: string;
  email: string;
  passwordHash: string;
  role: Role;
  createdAt: string;
  isActive: boolean;
}

interface Book {
  id: number;
  title: string;
  author: string;
  isbn: string;
  genre: string;
  publicationYear?: number;
  totalCopies: number;
  availableCopies: number;
}

interface BorrowRecord {
  id: number;
  userId: number;
  bookId: number;
  issueDate: string; // YYYY-MM-DD
  dueDate: string;   // YYYY-MM-DD
  returnDate?: string | null;
  status: BorrowStatus;
}

// Initial Seed Data (BCrypt hashed password for 'admin123' and 'user123')
const defaultHash = bcrypt.hashSync("admin123", 10);
const defaultUserHash = bcrypt.hashSync("user123", 10);
const todayStr = new Date().toISOString().split("T")[0];

function addDays(dateStr: string, days: number): string {
  const d = new Date(dateStr);
  d.setDate(d.getDate() + days);
  return d.toISOString().split("T")[0];
}

const users: User[] = [
  {
    id: 1,
    name: "System Administrator",
    email: "admin@library.com",
    passwordHash: defaultHash,
    role: Role.ADMIN,
    createdAt: new Date().toISOString(),
    isActive: true
  },
  {
    id: 2,
    name: "John Member",
    email: "john@library.com",
    passwordHash: defaultUserHash,
    role: Role.MEMBER,
    createdAt: new Date().toISOString(),
    isActive: true
  },
  {
    id: 3,
    name: "Sarah Jenkins",
    email: "sarah@library.com",
    passwordHash: defaultUserHash,
    role: Role.MEMBER,
    createdAt: new Date().toISOString(),
    isActive: true
  }
];

const books: Book[] = [
  {
    id: 1,
    title: "Clean Code: A Handbook of Agile Software Craftsmanship",
    author: "Robert C. Martin",
    isbn: "978-0132350884",
    genre: "Software Engineering",
    publicationYear: 2008,
    totalCopies: 5,
    availableCopies: 4
  },
  {
    id: 2,
    title: "Spring Boot in Action",
    author: "Craig Walls",
    isbn: "978-1617292545",
    genre: "Computer Science",
    publicationYear: 2022,
    totalCopies: 4,
    availableCopies: 3
  },
  {
    id: 3,
    title: "Design Patterns: Elements of Reusable Object-Oriented Software",
    author: "Erich Gamma et al.",
    isbn: "978-0201633610",
    genre: "Architecture",
    publicationYear: 1994,
    totalCopies: 3,
    availableCopies: 3
  },
  {
    id: 4,
    title: "Effective Java (3rd Edition)",
    author: "Joshua Bloch",
    isbn: "978-0134685991",
    genre: "Programming",
    publicationYear: 2018,
    totalCopies: 6,
    availableCopies: 5
  },
  {
    id: 5,
    title: "The Pragmatic Programmer: Your Journey To Mastery",
    author: "Andrew Hunt, David Thomas",
    isbn: "978-0135957059",
    genre: "Software Engineering",
    publicationYear: 2019,
    totalCopies: 4,
    availableCopies: 2
  },
  {
    id: 6,
    title: "System Design Interview – An Insider's Guide",
    author: "Alex Xu",
    isbn: "979-8664653403",
    genre: "System Design",
    publicationYear: 2020,
    totalCopies: 5,
    availableCopies: 5
  }
];

const borrowRecords: BorrowRecord[] = [
  {
    id: 1,
    userId: 2,
    bookId: 1,
    issueDate: addDays(todayStr, -5),
    dueDate: addDays(todayStr, 9),
    returnDate: null,
    status: BorrowStatus.BORROWED
  },
  {
    id: 2,
    userId: 2,
    bookId: 5,
    issueDate: addDays(todayStr, -20),
    dueDate: addDays(todayStr, -6),
    returnDate: null,
    status: BorrowStatus.OVERDUE
  },
  {
    id: 3,
    userId: 3,
    bookId: 2,
    issueDate: addDays(todayStr, -10),
    dueDate: addDays(todayStr, 4),
    returnDate: null,
    status: BorrowStatus.BORROWED
  }
];

let nextUserId = 4;
let nextBookId = 7;
let nextBorrowId = 4;

// Helper to calculate overdue records dynamically
function syncOverdueStatus() {
  const now = new Date().toISOString().split("T")[0];
  borrowRecords.forEach(rec => {
    if (rec.status === BorrowStatus.BORROWED && rec.dueDate < now) {
      rec.status = BorrowStatus.OVERDUE;
    }
  });
}

// --- EXPRESS SERVER APP SETUP ---

async function startServer() {
  const app = express();
  app.use(express.json());

  // CORS Middleware
  app.use((req, res, next) => {
    res.header("Access-Control-Allow-Origin", "*");
    res.header("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS");
    res.header("Access-Control-Allow-Headers", "Content-Type, Authorization");
    if (req.method === "OPTIONS") {
      return res.sendStatus(200);
    }
    next();
  });

  // JWT Verification Middleware
  function authenticateToken(req: any, res: any, next: any) {
    const authHeader = req.headers["authorization"];
    const token = authHeader && authHeader.split(" ")[1];

    if (!token) {
      return res.status(401).json({ status: 401, message: "Unauthorized: Missing token" });
    }

    jwt.verify(token, JWT_SECRET, (err: any, user: any) => {
      if (err) {
        return res.status(403).json({ status: 403, message: "Forbidden: Invalid or expired token" });
      }
      req.user = user;
      next();
    });
  }

  function requireAdmin(req: any, res: any, next: any) {
    if (!req.user || req.user.role !== Role.ADMIN) {
      return res.status(403).json({ status: 403, message: "Access Denied: Admin role required" });
    }
    next();
  }

  // --- RESTful API ENDPOINTS ---

  // Health Check
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", app: "Library Management System", timestamp: new Date() });
  });

  // Auth Endpoints
  app.post("/api/auth/register", (req, res) => {
    const { name, email, password, role } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ status: 400, message: "Name, email, and password are required" });
    }

    const existing = users.find(u => u.email.toLowerCase() === email.toLowerCase());
    if (existing) {
      return res.status(400).json({ status: 400, message: `Email is already registered: ${email}` });
    }

    const userRole = role === "ADMIN" ? Role.ADMIN : Role.MEMBER;
    const passwordHash = bcrypt.hashSync(password, 10);

    const newUser: User = {
      id: nextUserId++,
      name,
      email,
      passwordHash,
      role: userRole,
      createdAt: new Date().toISOString(),
      isActive: true
    };

    users.push(newUser);

    const token = jwt.sign({ id: newUser.id, email: newUser.email, role: newUser.role, name: newUser.name }, JWT_SECRET, {
      expiresIn: JWT_EXPIRATION
    });

    res.status(201).json({
      token,
      id: newUser.id,
      name: newUser.name,
      email: newUser.email,
      role: newUser.role
    });
  });

  app.post("/api/auth/login", (req, res) => {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ status: 400, message: "Email and password are required" });
    }

    const user = users.find(u => u.email.toLowerCase() === email.toLowerCase());
    if (!user || !bcrypt.compareSync(password, user.passwordHash)) {
      return res.status(401).json({ status: 401, message: "Invalid email or password" });
    }

    if (!user.isActive) {
      return res.status(403).json({ status: 403, message: "Account is deactivated. Contact administrator." });
    }

    const token = jwt.sign({ id: user.id, email: user.email, role: user.role, name: user.name }, JWT_SECRET, {
      expiresIn: JWT_EXPIRATION
    });

    res.json({
      token,
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role
    });
  });

  app.get("/api/auth/me", authenticateToken, (req: any, res) => {
    const user = users.find(u => u.id === req.user.id);
    if (!user) {
      return res.status(404).json({ status: 404, message: "User not found" });
    }
    res.json({
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      createdAt: user.createdAt,
      isActive: user.isActive
    });
  });

  // User Management Endpoints (Admin Only)
  app.get("/api/users", authenticateToken, requireAdmin, (req: any, res) => {
    const list = users
      .filter(u => u.id !== 1) // Exclude system admin
      .map(u => ({
        id: u.id,
        name: u.name,
        email: u.email,
        role: u.role,
        createdAt: u.createdAt,
        isActive: u.isActive
      }));
    res.json(list);
  });

  app.get("/api/users/:id", authenticateToken, requireAdmin, (req: any, res) => {
    const userId = parseInt(req.params.id, 10);
    const user = users.find(u => u.id === userId);
    if (!user) {
      return res.status(404).json({ status: 404, message: `User not found with id: ${userId}` });
    }
    res.json({
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      createdAt: user.createdAt,
      isActive: user.isActive
    });
  });

  app.put("/api/users/:id", authenticateToken, requireAdmin, (req: any, res) => {
    const userId = parseInt(req.params.id, 10);
    const user = users.find(u => u.id === userId);
    if (!user) {
      return res.status(404).json({ status: 404, message: `User not found with id: ${userId}` });
    }

    const { name, email, role, isActive } = req.body;
    if (email) {
      const existing = users.find(u => u.email.toLowerCase() === email.toLowerCase() && u.id !== userId);
      if (existing) {
        return res.status(400).json({ status: 400, message: `Email is already registered: ${email}` });
      }
      user.email = email;
    }
    if (name) user.name = name;
    if (role) user.role = role === "ADMIN" ? Role.ADMIN : Role.MEMBER;
    if (isActive !== undefined) user.isActive = Boolean(isActive);

    res.json({
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      isActive: user.isActive
    });
  });

  app.delete("/api/users/:id", authenticateToken, requireAdmin, (req: any, res) => {
    const userId = parseInt(req.params.id, 10);
    const userIndex = users.findIndex(u => u.id === userId);
    if (userIndex === -1) {
      return res.status(404).json({ status: 404, message: `User not found with id: ${userId}` });
    }

    // Check if user has active borrow records
    syncOverdueStatus();
    const hasActiveBorrows = borrowRecords.some(r => r.userId === userId && (r.status === BorrowStatus.BORROWED || r.status === BorrowStatus.OVERDUE));
    if (hasActiveBorrows) {
      return res.status(400).json({
        status: 400,
        message: "Cannot delete user with active borrow records."
      });
    }

    users.splice(userIndex, 1);
    res.status(204).send();
  });

  // Book Controller Endpoints
  app.get("/api/books", (req, res) => {
    let { search, genre, page = "0", size = "10", sortBy = "title" } = req.query;
    let filtered = [...books];

    if (search && typeof search === "string") {
      const q = search.toLowerCase();
      filtered = filtered.filter(b =>
        b.title.toLowerCase().includes(q) ||
        b.author.toLowerCase().includes(q) ||
        b.isbn.includes(q) ||
        (b.publicationYear && b.publicationYear.toString().includes(q))
      );
    }

    if (genre && typeof genre === "string" && genre !== "ALL") {
      filtered = filtered.filter(b => b.genre.toLowerCase() === genre.toLowerCase());
    }

    // Sorting
    if (sortBy === "title") {
      filtered.sort((a, b) => a.title.localeCompare(b.title));
    } else if (sortBy === "author") {
      filtered.sort((a, b) => a.author.localeCompare(b.author));
    } else if (sortBy === "year") {
      filtered.sort((a, b) => (a.publicationYear || 0) - (b.publicationYear || 0));
    }

    const pageNum = parseInt(page as string, 10) || 0;
    const sizeNum = parseInt(size as string, 10) || 10;

    const totalElements = filtered.length;
    const totalPages = Math.ceil(totalElements / sizeNum) || 1;
    const startIndex = pageNum * sizeNum;
    const content = filtered.slice(startIndex, startIndex + sizeNum);

    res.json({
      content,
      pageable: {
        pageNumber: pageNum,
        pageSize: sizeNum
      },
      totalPages,
      totalElements,
      last: pageNum >= totalPages - 1,
      first: pageNum === 0
    });
  });

  app.get("/api/books/:id", (req, res) => {
    const bookId = parseInt(req.params.id, 10);
    const book = books.find(b => b.id === bookId);
    if (!book) {
      return res.status(404).json({ status: 404, message: `Book not found with id: ${bookId}` });
    }
    res.json(book);
  });

  app.post("/api/books", authenticateToken, requireAdmin, (req, res) => {
    const { title, author, isbn, genre, publicationYear, totalCopies } = req.body;
    if (!title || !author || !isbn || !genre || totalCopies === undefined) {
      return res.status(400).json({ status: 400, message: "Missing required book fields" });
    }

    if (books.some(b => b.isbn === isbn)) {
      return res.status(400).json({ status: 400, message: `Book with ISBN ${isbn} already exists.` });
    }

    const totalNum = parseInt(totalCopies, 10);
    if (totalNum <= 0) {
      return res.status(400).json({ status: 400, message: "Total copies must be at least 1" });
    }

    const newBook: Book = {
      id: nextBookId++,
      title,
      author,
      isbn,
      genre,
      publicationYear: publicationYear ? parseInt(publicationYear, 10) : undefined,
      totalCopies: totalNum,
      availableCopies: totalNum
    };

    books.push(newBook);
    res.status(201).json(newBook);
  });

  app.put("/api/books/:id", authenticateToken, requireAdmin, (req, res) => {
    const bookId = parseInt(req.params.id, 10);
    const book = books.find(b => b.id === bookId);
    if (!book) {
      return res.status(404).json({ status: 404, message: `Book not found with id: ${bookId}` });
    }

    const { title, author, genre, publicationYear, totalCopies } = req.body;
    const newTotal = parseInt(totalCopies, 10);
    const borrowedCount = book.totalCopies - book.availableCopies;

    if (newTotal < borrowedCount) {
      return res.status(400).json({
        status: 400,
        message: `Cannot set total copies lower than currently borrowed copies (${borrowedCount})`
      });
    }

    book.title = title || book.title;
    book.author = author || book.author;
    book.genre = genre || book.genre;
    if (publicationYear !== undefined) book.publicationYear = parseInt(publicationYear, 10);
    book.totalCopies = newTotal;
    book.availableCopies = newTotal - borrowedCount;

    res.json(book);
  });

  app.delete("/api/books/:id", authenticateToken, requireAdmin, (req, res) => {
    const bookId = parseInt(req.params.id, 10);
    const bookIndex = books.findIndex(b => b.id === bookId);
    if (bookIndex === -1) {
      return res.status(404).json({ status: 404, message: `Book not found with id: ${bookId}` });
    }

    syncOverdueStatus();
    const activeLoans = borrowRecords.some(r => r.bookId === bookId && (r.status === BorrowStatus.BORROWED || r.status === BorrowStatus.OVERDUE));
    if (activeLoans) {
      return res.status(400).json({
        status: 400,
        message: "Cannot delete book while there are active borrow records associated with it."
      });
    }

    books.splice(bookIndex, 1);
    res.status(204).send();
  });

  // Borrow Controller Endpoints
  app.post("/api/borrow", authenticateToken, (req, res) => {
    const userId = parseInt(req.query.userId as string || req.body.userId, 10);
    const bookId = parseInt(req.query.bookId as string || req.body.bookId, 10);

    if (!userId || !bookId) {
      return res.status(400).json({ status: 400, message: "userId and bookId parameters are required" });
    }

    const user = users.find(u => u.id === userId);
    if (!user) {
      return res.status(404).json({ status: 404, message: `User not found with id: ${userId}` });
    }
    if (!user.isActive) {
      return res.status(403).json({ status: 403, message: "Cannot issue book to deactivated user" });
    }

    const book = books.find(b => b.id === bookId);
    if (!book) {
      return res.status(404).json({ status: 404, message: `Book not found with id: ${bookId}` });
    }

    if (book.availableCopies <= 0) {
      return res.status(400).json({ status: 400, message: `No available copies left for book: ${book.title}` });
    }

    syncOverdueStatus();
    const userActiveBorrow = borrowRecords.find(r => r.userId === userId && r.bookId === bookId && (r.status === BorrowStatus.BORROWED || r.status === BorrowStatus.OVERDUE));
    if (userActiveBorrow) {
      return res.status(400).json({ status: 400, message: "User has already borrowed an active copy of this book." });
    }

    // Decrement available copy count
    book.availableCopies -= 1;

    const today = new Date().toISOString().split("T")[0];
    const dueDate = addDays(today, BORROW_PERIOD_DAYS);

    const record: BorrowRecord = {
      id: nextBorrowId++,
      userId: user.id,
      bookId: book.id,
      issueDate: today,
      dueDate: dueDate,
      returnDate: null,
      status: BorrowStatus.BORROWED
    };

    borrowRecords.push(record);

    res.status(201).json({
      id: record.id,
      userId: user.id,
      userName: user.name,
      userEmail: user.email,
      bookId: book.id,
      bookTitle: book.title,
      bookAuthor: book.author,
      bookIsbn: book.isbn,
      issueDate: record.issueDate,
      dueDate: record.dueDate,
      returnDate: record.returnDate,
      status: record.status
    });
  });

  app.put("/api/borrow/return/:recordId", authenticateToken, (req, res) => {
    const recordId = parseInt(req.params.recordId, 10);
    const record = borrowRecords.find(r => r.id === recordId);
    if (!record) {
      return res.status(404).json({ status: 404, message: `Borrow record not found with id: ${recordId}` });
    }

    if (record.status === BorrowStatus.RETURNED) {
      return res.status(400).json({ status: 400, message: "Book has already been returned." });
    }

    // Set return date and status
    record.returnDate = new Date().toISOString().split("T")[0];
    record.status = BorrowStatus.RETURNED;

    // Increment book available copies
    const book = books.find(b => b.id === record.bookId);
    if (book) {
      book.availableCopies += 1;
    }

    const user = users.find(u => u.id === record.userId);

    res.json({
      id: record.id,
      userId: record.userId,
      userName: user?.name || "Unknown",
      userEmail: user?.email || "Unknown",
      bookId: record.bookId,
      bookTitle: book?.title || "Unknown",
      bookAuthor: book?.author || "Unknown",
      bookIsbn: book?.isbn || "Unknown",
      issueDate: record.issueDate,
      dueDate: record.dueDate,
      returnDate: record.returnDate,
      status: record.status
    });
  });

  app.get("/api/borrow/user/:userId", authenticateToken, (req: any, res) => {
    const userId = parseInt(req.params.userId, 10);
    syncOverdueStatus();

    const userRecs = borrowRecords.filter(r => r.userId === userId);
    const response = userRecs.map(r => {
      const u = users.find(user => user.id === r.userId);
      const b = books.find(book => book.id === r.bookId);
      return {
        id: r.id,
        userId: r.userId,
        userName: u?.name || "Unknown",
        userEmail: u?.email || "Unknown",
        bookId: r.bookId,
        bookTitle: b?.title || "Unknown",
        bookAuthor: b?.author || "Unknown",
        bookIsbn: b?.isbn || "Unknown",
        issueDate: r.issueDate,
        dueDate: r.dueDate,
        returnDate: r.returnDate,
        status: r.status
      };
    });

    res.json(response);
  });

  app.get("/api/borrow/all", authenticateToken, requireAdmin, (req: any, res) => {
    syncOverdueStatus();
    const response = borrowRecords.map(r => {
      const u = users.find(user => user.id === r.userId);
      const b = books.find(book => book.id === r.bookId);
      return {
        id: r.id,
        userId: r.userId,
        userName: u?.name || "Unknown",
        userEmail: u?.email || "Unknown",
        bookId: r.bookId,
        bookTitle: b?.title || "Unknown",
        bookAuthor: b?.author || "Unknown",
        bookIsbn: b?.isbn || "Unknown",
        issueDate: r.issueDate,
        dueDate: r.dueDate,
        returnDate: r.returnDate,
        status: r.status
      };
    });

    res.json(response);
  });

  // Code Explorer API for Frontend Source Code Inspector
  app.get("/api/code-files", (req, res) => {
    const javaFiles: { path: string; category: string }[] = [
      { path: "pom.xml", category: "Build & Dependencies" },
      { path: "src/main/resources/application.properties", category: "Configuration" },
      { path: "src/main/resources/data.sql", category: "Configuration" },
      { path: "src/main/java/com/library/management/LibraryManagementApplication.java", category: "Main Class" },
      { path: "src/main/java/com/library/management/entity/User.java", category: "Entities" },
      { path: "src/main/java/com/library/management/entity/Book.java", category: "Entities" },
      { path: "src/main/java/com/library/management/entity/BorrowRecord.java", category: "Entities" },
      { path: "src/main/java/com/library/management/entity/Role.java", category: "Entities" },
      { path: "src/main/java/com/library/management/entity/BorrowStatus.java", category: "Entities" },
      { path: "src/main/java/com/library/management/repository/UserRepository.java", category: "Repositories" },
      { path: "src/main/java/com/library/management/repository/BookRepository.java", category: "Repositories" },
      { path: "src/main/java/com/library/management/repository/BorrowRecordRepository.java", category: "Repositories" },
      { path: "src/main/java/com/library/management/dto/LoginRequest.java", category: "DTOs" },
      { path: "src/main/java/com/library/management/dto/RegisterRequest.java", category: "DTOs" },
      { path: "src/main/java/com/library/management/dto/AuthResponse.java", category: "DTOs" },
      { path: "src/main/java/com/library/management/dto/BookDTO.java", category: "DTOs" },
      { path: "src/main/java/com/library/management/dto/BorrowRequestDTO.java", category: "DTOs" },
      { path: "src/main/java/com/library/management/dto/BorrowRecordResponseDTO.java", category: "DTOs" },
      { path: "src/main/java/com/library/management/dto/UserDTO.java", category: "DTOs" },
      { path: "src/main/java/com/library/management/security/JwtUtil.java", category: "Security" },
      { path: "src/main/java/com/library/management/security/JwtRequestFilter.java", category: "Security" },
      { path: "src/main/java/com/library/management/security/SecurityConfig.java", category: "Security" },
      { path: "src/main/java/com/library/management/security/CustomUserDetailsService.java", category: "Security" },
      { path: "src/main/java/com/library/management/service/AuthService.java", category: "Services" },
      { path: "src/main/java/com/library/management/service/UserService.java", category: "Services" },
      { path: "src/main/java/com/library/management/service/BookService.java", category: "Services" },
      { path: "src/main/java/com/library/management/service/BorrowService.java", category: "Services" },
      { path: "src/main/java/com/library/management/controller/AuthController.java", category: "Controllers" },
      { path: "src/main/java/com/library/management/controller/BookController.java", category: "Controllers" },
      { path: "src/main/java/com/library/management/controller/BorrowController.java", category: "Controllers" },
      { path: "src/main/java/com/library/management/controller/UserController.java", category: "Controllers" },
      { path: "src/main/java/com/library/management/exception/GlobalExceptionHandler.java", category: "Exception Handling" },
      { path: "src/main/java/com/library/management/exception/ResourceNotFoundException.java", category: "Exception Handling" },
      { path: "src/main/java/com/library/management/exception/BadRequestException.java", category: "Exception Handling" },
      { path: "src/main/java/com/library/management/exception/ErrorDetails.java", category: "Exception Handling" }
    ];

    res.json(javaFiles);
  });

  app.get("/api/code-file", (req, res) => {
    const filePath = req.query.path as string;
    if (!filePath) {
      return res.status(400).json({ error: "File path parameter required" });
    }

    const fullPath = path.join(process.cwd(), filePath);
    if (!fs.existsSync(fullPath)) {
      return res.status(404).json({ error: "File not found" });
    }

    try {
      const content = fs.readFileSync(fullPath, "utf-8");
      res.json({ path: filePath, content });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // --- VITE MIDDLEWARE FOR SERVING REACT FRONTEND ---
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa"
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch(err => {
  console.error("Failed to start server:", err);
  process.exit(1);
});