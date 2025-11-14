package com.library.controller;

import com.library.entity.Book;
import com.library.service.BookService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/books/statistics")
public class BookStatisticsController {

    @Autowired
    private BookService bookService;

    @GetMapping("/top-borrowed")
    @PreAuthorize("hasAnyRole('LIBRARIAN','ADMIN')")
    public List<Book> listTopBorrowed() {
        return bookService.findAllByBorrowedDesc();
    }
}
