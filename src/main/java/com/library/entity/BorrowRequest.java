package com.library.entity;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class BorrowRequest {
    private Integer id;
    private Integer userId;
    private Integer bookId;
    private String requestType;
    private String status;
    private Integer quantity;
    private String note;
    private Integer processedBy;
    private LocalDate dueDate;
    private Boolean extended;
    private Integer relatedRequestId;
    private Boolean reminderSent;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
