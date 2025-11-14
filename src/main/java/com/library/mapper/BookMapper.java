package com.library.mapper;

import com.library.entity.Book;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.util.List;

/**
 * Mapper interface for book persistence operations.
 */
@Mapper
public interface BookMapper {
    /**
     * Retrieve all books.
     */
    List<Book> findAll();

    /**
     * Find book by ID.
     */
    Book findById(@Param("id") Integer id);

    List<Book> findAllOrderByBorrowedDesc();

    /**
     * Insert book.
     */
    int insert(Book book);

    /**
     * Update book.
     */
    int update(Book book);

    /**
     * Delete book by ID.
     */
    int deleteById(@Param("id") Integer id);

    int updateInventoryAndBorrowed(@Param("id") Integer id,
                                   @Param("inventory") Integer inventory,
                                   @Param("totalBorrowed") Integer totalBorrowed);
}


