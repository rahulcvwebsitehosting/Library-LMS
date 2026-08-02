import React, { useState, useEffect } from "react";
import { Code2, Copy, Check, Download, FileCode, FolderTree, ChevronRight } from "lucide-react";
import { JavaCodeFile } from "../types";

// Bundled sample files so the explorer works without a backend
const SAMPLE_FILES: { path: string; category: string; content: string }[] = [
  {
    path: "pom.xml",
    category: "Project",
    content: `<?xml version="1.0" encoding="UTF-8"?>
<project xmlns="http://maven.apache.org/POM/4.0.0"
         xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
         xsi:schemaLocation="http://maven.apache.org/POM/4.0.0 https://maven.apache.org/xsd/maven-4.0.0.xsd">
    <modelVersion>4.0.0</modelVersion>

    <parent>
        <groupId>org.springframework.boot</groupId>
        <artifactId>spring-boot-starter-parent</artifactId>
        <version>3.3.0</version>
        <relativePath/>
    </parent>

    <groupId>com.library</groupId>
    <artifactId>library-lms</artifactId>
    <version>0.0.1-SNAPSHOT</version>
    <name>Library LMS</name>
    <description>Library management system REST API</description>

    <properties>
        <java.version>21</java.version>
    </properties>

    <dependencies>
        <dependency>
            <groupId>org.springframework.boot</groupId>
            <artifactId>spring-boot-starter-web</artifactId>
        </dependency>
        <dependency>
            <groupId>org.springframework.boot</groupId>
            <artifactId>spring-boot-starter-data-jpa</artifactId>
        </dependency>
        <dependency>
            <groupId>com.h2database</groupId>
            <artifactId>h2</artifactId>
            <scope>runtime</scope>
        </dependency>
        <dependency>
            <groupId>org.springframework.boot</groupId>
            <artifactId>spring-boot-starter-test</artifactId>
            <scope>test</scope>
        </dependency>
    </dependencies>
</project>`
  },
  {
    path: "src/main/resources/application.properties",
    category: "Project",
    content: `# Server
server.port=8080

# H2 in-memory database
spring.datasource.url=jdbc:h2:mem:librarydb
spring.datasource.driver-class-name=org.h2.Driver
spring.datasource.username=sa
spring.datasource.password=

# JPA
spring.jpa.hibernate.ddl-auto=update
spring.jpa.show-sql=true

# H2 console
spring.h2.console.enabled=true
spring.h2.console.path=/h2-console`
  },
  {
    path: "src/main/java/com/library/lms/LibraryLmsApplication.java",
    category: "Project",
    content: `package com.library.lms;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
public class LibraryLmsApplication {

    public static void main(String[] args) {
        SpringApplication.run(LibraryLmsApplication.class, args);
    }
}`
  },
  {
    path: "src/main/java/com/library/lms/model/Book.java",
    category: "Model",
    content: `package com.library.lms.model;

import jakarta.persistence.*;

@Entity
@Table(name = "books")
public class Book {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String title;

    @Column(nullable = false)
    private String author;

    @Column(unique = true, nullable = false)
    private String isbn;

    private String genre;
    private Integer publicationYear;
    private Integer totalCopies;
    private Integer availableCopies;

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }
    public String getAuthor() { return author; }
    public void setAuthor(String author) { this.author = author; }
    public String getIsbn() { return isbn; }
    public void setIsbn(String isbn) { this.isbn = isbn; }
    public String getGenre() { return genre; }
    public void setGenre(String genre) { this.genre = genre; }
    public Integer getPublicationYear() { return publicationYear; }
    public void setPublicationYear(Integer publicationYear) { this.publicationYear = publicationYear; }
    public Integer getTotalCopies() { return totalCopies; }
    public void setTotalCopies(Integer totalCopies) { this.totalCopies = totalCopies; }
    public Integer getAvailableCopies() { return availableCopies; }
    public void setAvailableCopies(Integer availableCopies) { this.availableCopies = availableCopies; }
}`
  },
  {
    path: "src/main/java/com/library/lms/model/BorrowRecord.java",
    category: "Model",
    content: `package com.library.lms.model;

import jakarta.persistence.*;
import java.time.LocalDate;

@Entity
@Table(name = "borrow_records")
public class BorrowRecord {

    public enum Status { BORROWED, RETURNED, OVERDUE }

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    private User user;

    @ManyToOne(fetch = FetchType.LAZY)
    private Book book;

    private LocalDate issueDate;
    private LocalDate dueDate;
    private LocalDate returnDate;

    @Enumerated(EnumType.STRING)
    private Status status = Status.BORROWED;

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public User getUser() { return user; }
    public void setUser(User user) { this.user = user; }
    public Book getBook() { return book; }
    public void setBook(Book book) { this.book = book; }
    public LocalDate getIssueDate() { return issueDate; }
    public void setIssueDate(LocalDate issueDate) { this.issueDate = issueDate; }
    public LocalDate getDueDate() { return dueDate; }
    public void setDueDate(LocalDate dueDate) { this.dueDate = dueDate; }
    public LocalDate getReturnDate() { return returnDate; }
    public void setReturnDate(LocalDate returnDate) { this.returnDate = returnDate; }
    public Status getStatus() { return status; }
    public void setStatus(Status status) { this.status = status; }
}`
  },
  {
    path: "src/main/java/com/library/lms/repository/BookRepository.java",
    category: "Repository",
    content: `package com.library.lms.repository;

import com.library.lms.model.Book;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

public interface BookRepository extends JpaRepository<Book, Long> {

    Page<Book> findByTitleContainingIgnoreCase(String title, Pageable pageable);

    Page<Book> findByGenreContainingIgnoreCase(String genre, Pageable pageable);

    boolean existsByIsbn(String isbn);
}`
  },
  {
    path: "src/main/java/com/library/lms/service/BookService.java",
    category: "Service",
    content: `package com.library.lms.service;

import com.library.lms.model.Book;
import com.library.lms.repository.BookRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class BookService {

    private final BookRepository bookRepository;

    public BookService(BookRepository bookRepository) {
        this.bookRepository = bookRepository;
    }

    public Page<Book> search(String query, String genre, int page, int size) {
        PageRequest pageable = PageRequest.of(page, size);
        if (query != null && !query.isBlank()) {
            return bookRepository.findByTitleContainingIgnoreCase(query, pageable);
        }
        if (genre != null && !genre.isBlank()) {
            return bookRepository.findByGenreContainingIgnoreCase(genre, pageable);
        }
        return bookRepository.findAll(pageable);
    }

    public Book findById(Long id) {
        return bookRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Book not found: " + id));
    }

    @Transactional
    public Book create(Book book) {
        if (bookRepository.existsByIsbn(book.getIsbn())) {
            throw new RuntimeException("ISBN already exists: " + book.getIsbn());
        }
        if (book.getAvailableCopies() == null) {
            book.setAvailableCopies(book.getTotalCopies());
        }
        return bookRepository.save(book);
    }

    @Transactional
    public Book update(Long id, Book updates) {
        Book book = findById(id);
        if (updates.getTitle() != null) book.setTitle(updates.getTitle());
        if (updates.getAuthor() != null) book.setAuthor(updates.getAuthor());
        if (updates.getIsbn() != null) book.setIsbn(updates.getIsbn());
        if (updates.getGenre() != null) book.setGenre(updates.getGenre());
        if (updates.getPublicationYear() != null) book.setPublicationYear(updates.getPublicationYear());
        if (updates.getTotalCopies() != null) book.setTotalCopies(updates.getTotalCopies());
        if (updates.getAvailableCopies() != null) book.setAvailableCopies(updates.getAvailableCopies());
        return bookRepository.save(book);
    }

    @Transactional
    public void delete(Long id) {
        bookRepository.deleteById(id);
    }
}`
  },
  {
    path: "src/main/java/com/library/lms/controller/BookController.java",
    category: "Controller",
    content: `package com.library.lms.controller;

import com.library.lms.model.Book;
import com.library.lms.service.BookService;
import org.springframework.data.domain.Page;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/books")
public class BookController {

    private final BookService bookService;

    public BookController(BookService bookService) {
        this.bookService = bookService;
    }

    @GetMapping
    public Page<Book> search(
            @RequestParam(required = false) String query,
            @RequestParam(required = false) String genre,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "12") int size) {
        return bookService.search(query, genre, page, size);
    }

    @GetMapping("/{id}")
    public Book getById(@PathVariable Long id) {
        return bookService.findById(id);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Book create(@RequestBody Book book) {
        return bookService.create(book);
    }

    @PutMapping("/{id}")
    public Book update(@PathVariable Long id, @RequestBody Book book) {
        return bookService.update(id, book);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id) {
        bookService.delete(id);
    }
}`
  },
  {
    path: "src/main/java/com/library/lms/controller/BorrowController.java",
    category: "Controller",
    content: `package com.library.lms.controller;

import com.library.lms.model.BorrowRecord;
import com.library.lms.service.BorrowService;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/borrow")
public class BorrowController {

    private final BorrowService borrowService;

    public BorrowController(BorrowService borrowService) {
        this.borrowService = borrowService;
    }

    @PostMapping
    public BorrowRecord issue(@RequestParam Long userId, @RequestParam Long bookId) {
        return borrowService.issue(userId, bookId);
    }

    @GetMapping("/user/{userId}")
    public List<BorrowRecord> byUser(@PathVariable Long userId) {
        return borrowService.findByUser(userId);
    }

    @GetMapping("/all")
    public List<BorrowRecord> all() {
        return borrowService.findAll();
    }

    @PutMapping("/return/{id}")
    public BorrowRecord returnBook(@PathVariable Long id) {
        return borrowService.returnBook(id);
    }
}`
  }
];

export const SpringBootCodeHub: React.FC = () => {
  const [fileList, setFileList] = useState<JavaCodeFile[]>(SAMPLE_FILES.map(f => ({ path: f.path, category: f.category })));
  const [selectedFilePath, setSelectedFilePath] = useState<string>("pom.xml");
  const [fileContent, setFileContent] = useState<string>(SAMPLE_FILES[0].content);
  const [loading, setLoading] = useState<boolean>(false);
  const [copied, setCopied] = useState<boolean>(false);

  useEffect(() => {
    fetch("/api/code-files")
      .then(res => res.json())
      .then(data => { if (Array.isArray(data) && data.length > 0) setFileList(data); })
      .catch(err => console.error(err));
  }, []);

  useEffect(() => {
    if (!selectedFilePath) return;
    const bundled = SAMPLE_FILES.find(f => f.path === selectedFilePath);
    if (bundled) { setFileContent(bundled.content); return; }
    setLoading(true);
    fetch(`/api/code-file?path=${encodeURIComponent(selectedFilePath)}`)
      .then(res => res.json())
      .then(data => setFileContent(data.content || "// Unable to load content"))
      .catch(err => setFileContent("// Error loading file: " + err.message))
      .finally(() => setLoading(false));
  }, [selectedFilePath]);

  const handleCopy = () => {
    navigator.clipboard.writeText(fileContent);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadFile = () => {
    const filename = selectedFilePath.split("/").pop() || "file.txt";
    const blob = new Blob([fileContent], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const categories = Array.from(new Set(fileList.map(f => f.category)));

  return (
    <div className="space-y-8 animate-fade-in">

      <div className="card">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <h1 className="page-title flex items-center gap-3">
              <Code2 className="w-6 h-6" strokeWidth={1.5} style={{ color: "var(--accent)" }} />
              Spring Boot Code Explorer
            </h1>
            <p className="page-subtitle">Browse Java backend source files</p>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={handleCopy} className="btn btn-ghost">
              <span className="flex items-center gap-2">
                {copied ? <Check className="w-3.5 h-3.5" strokeWidth={1.5} /> : <Copy className="w-3.5 h-3.5" strokeWidth={1.5} />}
                {copied ? "Copied" : "Copy"}
              </span>
            </button>
            <button onClick={handleDownloadFile} className="btn btn-secondary">
              <span className="flex items-center gap-2">
                <Download className="w-3.5 h-3.5" strokeWidth={1.5} />
                Download
              </span>
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* File Tree */}
        <div className="lg:col-span-4 card max-h-[750px] overflow-y-auto">
          <h2 className="text-xs font-medium uppercase tracking-[0.2em] text-[var(--text-secondary)] mb-4 flex items-center gap-2 pb-3 border-b border-[var(--border)]" style={{ fontFamily: "var(--font-body)" }}>
            <FolderTree className="w-4 h-4" strokeWidth={1.5} style={{ color: "var(--accent)" }} />
            Project Explorer
          </h2>

          <div className="space-y-5">
            {categories.map((category) => {
              const filesInCategory = fileList.filter(f => f.category === category);
              return (
                <div key={category} className="space-y-1">
                  <span className="text-[10px] font-medium text-[var(--text-tertiary)] uppercase tracking-[0.2em] block px-2" style={{ fontFamily: "var(--font-body)" }}>
                    {category}
                  </span>
                  {filesInCategory.map((file) => {
                    const isSelected = file.path === selectedFilePath;
                    const fileName = file.path.split("/").pop();
                    return (
                      <button
                        key={file.path}
                        onClick={() => setSelectedFilePath(file.path)}
                        className={`w-full text-left px-3 py-2 text-xs flex items-center justify-between transition-all duration-500 border-l-2
                          ${isSelected
                            ? "border-[var(--accent)] text-[var(--text)] bg-[var(--bg)]"
                            : "border-transparent text-[var(--text-secondary)] hover:text-[var(--text)] hover:bg-[var(--bg)]/50"
                          }`}
                        style={{ fontFamily: "'JetBrains Mono', 'Fira Code', monospace", fontSize: "0.75rem" }}
                      >
                        <span className="flex items-center gap-2 truncate">
                          <FileCode className={`w-3.5 h-3.5 shrink-0 ${isSelected ? "text-[var(--accent)]" : "text-[var(--text-tertiary)]"}`} strokeWidth={1.5} />
                          <span className="truncate">{fileName}</span>
                        </span>
                        {isSelected && <ChevronRight className="w-3.5 h-3.5 shrink-0" strokeWidth={1.5} style={{ color: "var(--accent)" }} />}
                      </button>
                    );
                  })}
                </div>
              );
            })}
          </div>
        </div>

        {/* Code Viewer */}
        <div className="lg:col-span-8 card flex flex-col overflow-hidden" style={{ padding: 0 }}>
          <div className="px-5 py-3 border-b border-[var(--border)] bg-[var(--bg-secondary)] flex items-center justify-between">
            <span className="text-xs tracking-[0.04em] font-medium text-[var(--text)] flex items-center gap-2" style={{ fontFamily: "'JetBrains Mono', 'Fira Code', monospace" }}>
              <FileCode className="w-4 h-4" strokeWidth={1.5} style={{ color: "var(--accent)" }} />
              {selectedFilePath}
            </span>
            <span className="text-[10px] tracking-[0.15em] uppercase font-medium px-2 py-0.5 border border-[var(--border)] text-[var(--text-secondary)]" style={{ fontFamily: "var(--font-body)", background: "var(--bg)" }}>
              {selectedFilePath.endsWith(".java")
                ? "Java Source"
                : selectedFilePath.endsWith(".xml")
                ? "Maven Config"
                : "Properties"}
            </span>
          </div>

          <div className="p-5 overflow-x-auto max-h-[680px] leading-relaxed" style={{ fontFamily: "'JetBrains Mono', 'Fira Code', monospace", fontSize: "0.75rem", color: "var(--text-secondary)" }}>
            {loading ? (
              <div className="py-20 text-center text-[var(--text-tertiary)]">
                <p style={{ fontFamily: "var(--font-body)" }} className="text-xs tracking-[0.08em]">Loading source code...</p>
              </div>
            ) : (
              <pre className="whitespace-pre">{fileContent}</pre>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
