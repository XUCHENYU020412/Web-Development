package com.library.service;

import com.library.entity.Book;
import com.library.mapper.BookMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

/**
 * Service layer for book operations.
 */
@Service
public class BookService {

    @Autowired
    private BookMapper bookMapper;

    /**
     * Retrieve all books.
     */
    public List<Book> findAll() {
        return bookMapper.findAll();
    }

    public List<Book> findAllByBorrowedDesc() {
        return bookMapper.findAllOrderByBorrowedDesc();
    }

    /**
     * Find book by ID.
     */
    public Book findById(Integer id) {
        return bookMapper.findById(id);
    }

    /**
     * Create a new book.
     */
    @Transactional
    public Book create(Book book) {
        if (book == null || !StringUtils.hasText(book.getTitle()) || !StringUtils.hasText(book.getAuthor())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Book title and author must not be empty.");
        }
        if (!StringUtils.hasText(book.getStatus())) {
            book.setStatus("AVAILABLE");
        }
        if (book.getInventory() == null || book.getInventory() < 0) {
            book.setInventory(0);
        }
        if (book.getTotalBorrowed() == null || book.getTotalBorrowed() < 0) {
            book.setTotalBorrowed(0);
        }
        bookMapper.insert(book);
        return bookMapper.findById(book.getId());
    }

    /**
     * Update an existing book.
     */
    @Transactional
    public Book update(Integer id, Book book) {
        Book existingBook = bookMapper.findById(id);
        if (existingBook == null) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Book not found.");
        }
        if (book == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Request body must not be null.");
        }
        if (book.getInventory() == null) {
            book.setInventory(existingBook.getInventory());
        }
        if (book.getTotalBorrowed() == null) {
            book.setTotalBorrowed(existingBook.getTotalBorrowed());
        }
        book.setId(id);
        bookMapper.update(book);
        return bookMapper.findById(id);
    }

    /**
     * Delete book by ID.
     */
    @Transactional
    public void deleteById(Integer id) {
        Book existingBook = bookMapper.findById(id);
        if (existingBook == null) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Book not found.");
        }
        bookMapper.deleteById(id);
    }
}

