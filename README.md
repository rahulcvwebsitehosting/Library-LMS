# Library Management System

> **Java Full Stack Development Internship** — Wyntrix Innovation OPC Private Limited

A full-stack web application for managing library records efficiently. Supports adding, viewing, updating, deleting, and searching books, along with user management and borrowing records.

---

## ✨ Key Features

| Feature | Description |
|---------|-------------|
| **Add New Books** | Add books with title, author, ISBN, genre, publication year, and stock count |
| **View Book Details** | Browse the catalog with detailed book cards showing availability |
| **Update Book Info** | Edit book details via admin controls |
| **Delete Books** | Remove books from the catalog (with safety checks for active loans) |
| **Search Books** | Search by title, author, ISBN, or publication year; filter by genre; sort by title/author/year |
| **User Management** | Register, login, profile editing, user deactivation/activation |
| **Borrow Management** | Issue books (14-day period), return processing, overdue tracking |
| **Database Integration** | In-memory store (Express) / H2 database (Spring Boot) |
| **Responsive UI** | Works on desktop, tablet, and mobile with adaptive layout |

---

## 🛠 Tech Stack

### Frontend
- **React 19** with TypeScript
- **Vite** (build tool)
- **Tailwind CSS 4** (utility-first styling)
- **Lucide React** (icons)

### Backend (Express — runs on Node.js)
- **Express** + TypeScript
- **JWT** authentication
- **bcryptjs** password hashing

### Backend (Java Spring Boot — reference implementation)
- **Spring Boot 3** with JPA/Hibernate
- **H2 Database** (embedded)
- **Spring Security** with JWT
- **Maven** build

---

## 🚀 Running Locally

### Prerequisites
- Node.js 18+

### Setup & Run

```bash
# 1. Install dependencies
npm install

# 2. Start the app (Express backend + Vite dev server)
npm run dev
```

Open `http://localhost:5173` in your browser.

### Quick Demo Credentials

| Role | Email | Password |
|------|-------|----------|
| Admin | `admin@library.com` | `admin123` |
| Member | `john@library.com` | `user123` |

---

## 📁 Project Structure

```
├── server.ts                 # Express backend (all API endpoints)
├── src/
│   ├── App.tsx               # Main React app with theme, auth, routing
│   ├── index.css             # Design system (CSS variables + utility classes)
│   ├── types.ts              # Shared TypeScript types
│   ├── main.tsx              # React entry point
│   └── components/
│       ├── AuthModal.tsx         # Login/Register with role selection
│       ├── BookCatalog.tsx       # Book grid with search, filter, sort, pagination
│       ├── BookModal.tsx         # Add/Edit book form
│       ├── Header.tsx            # Top navigation bar
│       ├── Sidebar.tsx           # Role-based navigation sidebar
│       ├── MemberDashboard.tsx   # Member's loans, history, overdue alerts
│       ├── AdminBorrowManagement.tsx  # Admin borrow/return management
│       ├── UserManagement.tsx    # Admin user directory with edit/deactivate
│       ├── IssueBookModal.tsx    # Issue book to member form
│       ├── UserProfileModal.tsx  # Profile editing modal
│       ├── Toast.tsx             # Toast notification system
│       └── SpringBootCodeHub.tsx # In-browser Java source explorer
├── src/main/java/...         # Spring Boot backend (Java)
│   ├── entity/               # JPA entities (Book, User, BorrowRecord)
│   ├── repository/           # Spring Data repositories
│   ├── service/              # Business logic services
│   ├── controller/           # REST controllers
│   ├── dto/                  # Data transfer objects
│   ├── security/             # JWT auth + Spring Security config
│   └── exception/            # Global exception handling
├── src/main/resources/
│   ├── application.properties  # Spring Boot config
│   └── data.sql                # Seed data
├── index.html
├── vite.config.ts
├── package.json
└── pom.xml
```

---

## 🌐 API Endpoints

### Authentication
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register a new user |
| POST | `/api/auth/login` | Login (returns JWT) |
| GET | `/api/auth/me` | Get current user profile |

### Books
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/books` | List books (search, filter, paginate, sort) |
| GET | `/api/books/:id` | Get single book |
| POST | `/api/books` | Add new book (admin only) |
| PUT | `/api/books/:id` | Update book (admin only) |
| DELETE | `/api/books/:id` | Delete book (admin only) |

### Borrow Records
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/borrow` | Issue a book to a user |
| PUT | `/api/borrow/return/:id` | Return a borrowed book |
| GET | `/api/borrow/user/:userId` | Get user's borrowing history |
| GET | `/api/borrow/all` | Get all borrow records (admin only) |

### Users
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/users` | List all users (admin only) |
| PUT | `/api/users/:id` | Update user profile or deactivate |

---

## 🧪 Building for Production

```bash
npm run build
```

Builds the frontend to `dist/` and bundles the Express server to `dist/server.cjs`.

Run the production build:

```bash
npm start
```

---

## 📄 License

This project was developed as part of the Java Full Stack Development Internship at **Wyntrix Innovation OPC Private Limited**.
