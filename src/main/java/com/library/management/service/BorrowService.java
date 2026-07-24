package com.library.management.service;

import com.library.management.dto.BorrowRecordResponseDTO;
import com.library.management.entity.Book;
import com.library.management.entity.BorrowRecord;
import com.library.management.entity.BorrowStatus;
import com.library.management.entity.User;
import com.library.management.exception.BadRequestException;
import com.library.management.exception.ResourceNotFoundException;
import com.library.management.repository.BookRepository;
import com.library.management.repository.BorrowRecordRepository;
import com.library.management.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class BorrowService {

    @Autowired
    private BorrowRecordRepository borrowRecordRepository;

    @Autowired
    private BookRepository bookRepository;

    @Autowired
    private UserRepository userRepository;

    @Transactional
    public BorrowRecordResponseDTO issueBook(Long userId, Long bookId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + userId));

        Book book = bookRepository.findById(bookId)
                .orElseThrow(() -> new ResourceNotFoundException("Book not found with id: " + bookId));

        if (book.getAvailableCopies() <= 0) {
            throw new BadRequestException("No available copies left for book: " + book.getTitle());
        }

        // Check if user already borrowed this book and hasn't returned it yet
        List<BorrowRecord> activeLoans = borrowRecordRepository.findByUserIdAndBookIdAndStatus(userId, bookId, BorrowStatus.BORROWED);
        if (!activeLoans.isEmpty()) {
            throw new BadRequestException("User has already borrowed an active copy of this book.");
        }

        // Decrement available copies
        book.setAvailableCopies(book.getAvailableCopies() - 1);
        bookRepository.save(book);

        // Create BorrowRecord (14 days period)
        LocalDate today = LocalDate.now();
        BorrowRecord record = BorrowRecord.builder()
                .user(user)
                .book(book)
                .issueDate(today)
                .dueDate(today.plusDays(14))
                .status(BorrowStatus.BORROWED)
                .build();

        BorrowRecord savedRecord = borrowRecordRepository.save(record);
        return mapToDTO(savedRecord);
    }

    @Transactional
    public BorrowRecordResponseDTO returnBook(Long recordId) {
        BorrowRecord record = borrowRecordRepository.findById(recordId)
                .orElseThrow(() -> new ResourceNotFoundException("Borrow record not found with id: " + recordId));

        if (record.getStatus() == BorrowStatus.RETURNED) {
            throw new BadRequestException("Book has already been returned.");
        }

        // Set return date and status
        record.setReturnDate(LocalDate.now());
        record.setStatus(BorrowStatus.RETURNED);

        // Increment book available copies
        Book book = record.getBook();
        book.setAvailableCopies(book.getAvailableCopies() + 1);
        bookRepository.save(book);

        BorrowRecord updatedRecord = borrowRecordRepository.save(record);
        return mapToDTO(updatedRecord);
    }

    public List<BorrowRecordResponseDTO> getUserBorrowingHistory(Long userId) {
        if (!userRepository.existsById(userId)) {
            throw new ResourceNotFoundException("User not found with id: " + userId);
        }

        List<BorrowRecord> records = borrowRecordRepository.findByUserId(userId);
        
        // Dynamically update status to OVERDUE if past due date and not returned
        LocalDate today = LocalDate.now();
        records.forEach(record -> {
            if (record.getStatus() == BorrowStatus.BORROWED && record.getDueDate().isBefore(today)) {
                record.setStatus(BorrowStatus.OVERDUE);
                borrowRecordRepository.save(record);
            }
        });

        return records.stream().map(this::mapToDTO).collect(Collectors.toList());
    }

    public List<BorrowRecordResponseDTO> getAllBorrowRecords() {
        List<BorrowRecord> records = borrowRecordRepository.findAll();
        LocalDate today = LocalDate.now();
        records.forEach(record -> {
            if (record.getStatus() == BorrowStatus.BORROWED && record.getDueDate().isBefore(today)) {
                record.setStatus(BorrowStatus.OVERDUE);
                borrowRecordRepository.save(record);
            }
        });
        return records.stream().map(this::mapToDTO).collect(Collectors.toList());
    }

    private BorrowRecordResponseDTO mapToDTO(BorrowRecord record) {
        return BorrowRecordResponseDTO.builder()
                .id(record.getId())
                .userId(record.getUser().getId())
                .userName(record.getUser().getName())
                .userEmail(record.getUser().getEmail())
                .bookId(record.getBook().getId())
                .bookTitle(record.getBook().getTitle())
                .bookAuthor(record.getBook().getAuthor())
                .bookIsbn(record.getBook().getIsbn())
                .issueDate(record.getIssueDate())
                .dueDate(record.getDueDate())
                .returnDate(record.getReturnDate())
                .status(record.getStatus())
                .build();
    }
}
