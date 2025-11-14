package com.library.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class BorrowRequestResponse {
    private Integer id;
    private Integer userId;
    private String userName;
    private Integer bookId;
    private String bookTitle;
    private String requestType;
    private String status;
    private Integer quantity;
    private String note;
    private Integer processedBy;
    private String processedByName;
    private LocalDate dueDate;
    private Boolean extended;
    private Integer relatedRequestId;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    private String cycleStatus;
    private Boolean actionable;
}
