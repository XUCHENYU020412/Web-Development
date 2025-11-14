package com.library.dto;

import lombok.Data;

@Data
public class BorrowRequestCreateRequest {
    private Integer bookId;
    private String requestType; // BORROW, RETURN, EXTEND
    private Integer quantity;
    private String note;
    private Integer relatedRequestId;
}
