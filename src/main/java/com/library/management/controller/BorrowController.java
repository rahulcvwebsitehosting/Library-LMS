package com.library.management.controller;

import com.library.management.dto.BorrowRecordResponseDTO;
import com.library.management.service.BorrowService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/borrow")
@CrossOrigin(origins = "*")
public class BorrowController {

    @Autowired
    private BorrowService borrowService;

    @PostMapping
    public ResponseEntity<BorrowRecordResponseDTO> issueBook(
            @RequestParam Long userId,
            @RequestParam Long bookId) {
        BorrowRecordResponseDTO response = borrowService.issueBook(userId, bookId);
        return new ResponseEntity<>(response, HttpStatus.CREATED);
    }

    @PutMapping("/return/{recordId}")
    public ResponseEntity<BorrowRecordResponseDTO> returnBook(@PathVariable Long recordId) {
        BorrowRecordResponseDTO response = borrowService.returnBook(recordId);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/user/{userId}")
    public ResponseEntity<List<BorrowRecordResponseDTO>> getUserBorrowingHistory(@PathVariable Long userId) {
        List<BorrowRecordResponseDTO> history = borrowService.getUserBorrowingHistory(userId);
        return ResponseEntity.ok(history);
    }

    @GetMapping("/all")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<BorrowRecordResponseDTO>> getAllBorrowRecords() {
        List<BorrowRecordResponseDTO> allRecords = borrowService.getAllBorrowRecords();
        return ResponseEntity.ok(allRecords);
    }
}
