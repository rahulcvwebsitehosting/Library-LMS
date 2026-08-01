# LibCore — Library Management System

A modern full-stack web application for efficiently managing library records, book catalogs, user registrations, borrowing workflows, and loan tracking — all in one place.

---

## Features

- **Book Catalog** — Browse, search, filter, sort, and paginate the full book collection
- **Add / Edit / Delete Books** — Admin controls to manage the catalog (title, author, ISBN, genre, year, stock)
- **Issue & Return Books** — 14-day loan periods with automatic due date tracking
- **Overdue Alerts** — Visual warnings when loans have passed their due date
- **User Management** — Registration, login, profile editing, role-based access (Admin & Member)
- **Borrow Audit Trail** — Full borrowing history per user with status tracking
- **Dark Mode** — Light and dark theme with system preference persistence
- **Responsive Design** — Works on desktop, tablet, and mobile

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 19, TypeScript, Tailwind CSS 4 |
| Build Tool | Vite |
| Icons | Lucide React |
| Backend | Express.js + TypeScript |
| Auth | JWT (jsonwebtoken), bcryptjs |
| Database | In-memory store (Express) / H2 database (Spring Boot) |
| Java Backend (optional) | Spring Boot 3, JPA/Hibernate, Spring Security |

---

## Quick Start

### Prerequisites
- **Node.js 18+**

### Install & Run

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Demo Credentials

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@library.com | admin123 |
| Member | john@library.com | user123 |

---

## Project Structure

```
├── server.ts              # Express backend (all API routes + auth)
├── src/
│   ├── App.tsx            # Root component (routing, auth, theme)
│   ├── index.css          # Design system (Tailwind + CSS variables)
│   ├── types.ts           # Shared TypeScript types
│   ├── main.tsx           # React entry point
│   └── components/
│       ├── AuthModal.tsx           # Login / Register modal
│       ├── BookCatalog.tsx         # Book grid + search/filter/sort
│       ├── BookModal.tsx           # Add / Edit book form
│       ├── Header.tsx              # Top navigation bar
│       ├── Sidebar.tsx             # Role-based sidebar nav
│       ├── MemberDashboard.tsx     # My Loans + loan history
│       ├── AdminBorrowManagement.tsx  # Admin borrow/return audit
│       ├── UserManagement.tsx      # Admin user directory
│       ├── IssueBookModal.tsx      # Issue a book to a member
│       ├── UserProfileModal.tsx    # Profile editing
│       ├── Toast.tsx              # Toast notification system
│       └── SpringBootCodeHub.tsx  # Java backend source explorer
├── index.html
├── vite.config.ts
├── tsconfig.json
└── package.json
```

---

## API Endpoints

### Authentication
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register a new user |
| POST | `/api/auth/login` | Login, returns JWT |
| GET | `/api/auth/me` | Get current user profile |

### Books
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/books` | List books (search, filter, sort, paginate) |
| GET | `/api/books/:id` | Get a single book |
| POST | `/api/books` | Add a new book *(admin)* |
| PUT | `/api/books/:id` | Update a book *(admin)* |
| DELETE | `/api/books/:id` | Delete a book *(admin)* |

### Borrowing
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/borrow?userId=&bookId=` | Issue a book to a user |
| PUT | `/api/borrow/return/:id` | Return a borrowed book |
| GET | `/api/borrow/user/:userId` | Get user's borrowing history |
| GET | `/api/borrow/all` | Get all borrow records *(admin)* |

### Users
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/users` | List all users *(admin)* |
| PUT | `/api/users/:id` | Update user profile or status |

---

## Building for Production

```bash
npm run build
npm start
```

Builds the frontend to `dist/` and bundles the Express server.

---

## Environment Variables

Copy `.env.example` to `.env` and configure:

| Variable | Description |
|----------|-------------|
| `JWT_SECRET` | Secret key for JWT signing |
| `PORT` | Server port (default: 3000) |
| `NODE_ENV` | Environment mode |

---

## License

Built with care. Free to use and modify for educational and personal projects.
