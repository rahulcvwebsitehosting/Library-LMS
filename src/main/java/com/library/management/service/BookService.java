package com.library.management.service;

import com.library.management.dto.BookDTO;
import com.library.management.entity.Book;
import com.library.management.exception.BadRequestException;
import com.library.management.exception.ResourceNotFoundException;
import com.library.management.repository.BookRepository;
import com.library.management.repository.BorrowRecordRepository;
import com.library.management.entity.BorrowStatus;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class BookService {

    @Autowired
    private BookRepository bookRepository;

    @Autowired
    private BorrowRecordRepository borrowRecordRepository;

    public Page<BookDTO> getAllBooks(String search, String genre, int page, int size, String sortBy) {
        Pageable pageable = PageRequest.of(page, size, Sort.by(sortBy).ascending());
        Page<Book> booksPage = bookRepository.searchBooks(search, genre, pageable);
        return booksPage.map(this::mapToDTO);
    }

    public BookDTO getBookById(Long id) {
        Book book = bookRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Book not found with id: " + id));
        return mapToDTO(book);
    }

    @Transactional
    public BookDTO createBook(BookDTO bookDTO) {
        if (bookRepository.existsByIsbn(bookDTO.getIsbn())) {
            throw new BadRequestException("Book with ISBN " + bookDTO.getIsbn() + " already exists.");
        }

        Book book = Book.builder()
                .title(bookDTO.getTitle())
                .author(bookDTO.getAuthor())
                .isbn(bookDTO.getIsbn())
                .genre(bookDTO.getGenre())
                .publicationYear(bookDTO.getPublicationYear())
                .totalCopies(bookDTO.getTotalCopies())
                .availableCopies(bookDTO.getTotalCopies()) // Initial available = total
                .build();

        Book savedBook = bookRepository.save(book);
        return mapToDTO(savedBook);
    }

    @Transactional
    public BookDTO updateBook(Long id, BookDTO bookDTO) {
        Book book = bookRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Book not found with id: " + id));

        int borrowedCount = book.getTotalCopies() - book.getAvailableCopies();
        if (bookDTO.getTotalCopies() < borrowedCount) {
            throw new BadRequestException("Cannot set total copies lower than currently borrowed copies (" + borrowedCount + ")");
        }

        book.setTitle(bookDTO.getTitle());
        book.setAuthor(bookDTO.getAuthor());
        book.setGenre(bookDTO.getGenre());
        book.setPublicationYear(bookDTO.getPublicationYear());
        book.setTotalCopies(bookDTO.getTotalCopies());
        book.setAvailableCopies(bookDTO.getTotalCopies() - borrowedCount);

        Book updatedBook = bookRepository.save(book);
        return mapToDTO(updatedBook);
    }

    @Transactional
    public void deleteBook(Long id) {
        Book book = bookRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Book not found with id: " + id));

        boolean hasActiveBorrows = borrowRecordRepository.existsByBookIdAndStatus(id, BorrowStatus.BORROWED) ||
                                   borrowRecordRepository.existsByBookIdAndStatus(id, BorrowStatus.OVERDUE);

        if (hasActiveBorrows) {
            throw new BadRequestException("Cannot delete book while there are active borrow records associated with it.");
        }

        bookRepository.delete(book);
    }

    private BookDTO mapToDTO(Book book) {
        return BookDTO.builder()
                .id(book.getId())
                .title(book.getTitle())
                .author(book.getAuthor())
                .isbn(book.getIsbn())
                .genre(book.getGenre())
                .publicationYear(book.getPublicationYear())
                .totalCopies(book.getTotalCopies())
                .availableCopies(book.getAvailableCopies())
                .build();
    }
}
