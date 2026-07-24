-- Seed Initial Users (Passwords encrypted with BCrypt for 'admin123' and 'user123')
INSERT INTO users (id, name, email, password, role, created_at, is_active) VALUES 
(1, 'System Administrator', 'admin@library.com', '$2a$10$E2S/Z1xM9zI7V0u6L7e0ee.f5vM4Q1k1g1R1/O8R0zW0Xz.yYyO7y', 'ADMIN', CURRENT_TIMESTAMP, true),
(2, 'John Member', 'john@library.com', '$2a$10$E2S/Z1xM9zI7V0u6L7e0ee.f5vM4Q1k1g1R1/O8R0zW0Xz.yYyO7y', 'MEMBER', CURRENT_TIMESTAMP, true),
(3, 'Sarah Jenkins', 'sarah@library.com', '$2a$10$E2S/Z1xM9zI7V0u6L7e0ee.f5vM4Q1k1g1R1/O8R0zW0Xz.yYyO7y', 'MEMBER', CURRENT_TIMESTAMP, true);

-- Seed Initial Books Catalog
INSERT INTO books (id, title, author, isbn, genre, publication_year, total_copies, available_copies) VALUES
(1, 'Clean Code: A Handbook of Agile Software Craftsmanship', 'Robert C. Martin', '978-0132350884', 'Software Engineering', 2008, 5, 4),
(2, 'Spring Boot in Action', 'Craig Walls', '978-1617292545', 'Computer Science', 2022, 4, 3),
(3, 'Design Patterns: Elements of Reusable Object-Oriented Software', 'Erich Gamma et al.', '978-0201633610', 'Architecture', 1994, 3, 3),
(4, 'Effective Java (3rd Edition)', 'Joshua Bloch', '978-0134685991', 'Programming', 2018, 6, 5),
(5, 'The Pragmatic Programmer: Your Journey To Mastery', 'Andrew Hunt, David Thomas', '978-0135957059', 'Software Engineering', 2019, 4, 2),
(6, 'System Design Interview – An Insider\'s Guide', 'Alex Xu', '979-8664653403', 'System Design', 2020, 5, 5);

-- Seed Sample Borrow Records
INSERT INTO borrow_records (id, user_id, book_id, issue_date, due_date, return_date, status) VALUES
(1, 2, 1, CURRENT_DATE - 5, CURRENT_DATE + 9, NULL, 'BORROWED'),
(2, 2, 5, CURRENT_DATE - 20, CURRENT_DATE - 6, NULL, 'OVERDUE'),
(3, 3, 2, CURRENT_DATE - 10, CURRENT_DATE + 4, NULL, 'BORROWED');
