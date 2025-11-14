package com.library.controller;

import com.library.dto.BorrowRequestCreateRequest;
import com.library.dto.BorrowRequestDecisionRequest;
import com.library.dto.BorrowRequestResponse;
import com.library.service.BorrowRequestService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/borrow-requests")
public class BorrowRequestController {

    @Autowired
    private BorrowRequestService borrowRequestService;

    @PostMapping
    @PreAuthorize("hasRole('USER')")
    public BorrowRequestResponse create(@RequestBody BorrowRequestCreateRequest request) {
        return borrowRequestService.createRequest(currentEmail(), request);
    }

    @GetMapping("/my")
    @PreAuthorize("hasRole('USER')")
    public List<BorrowRequestResponse> myRequests() {
        return borrowRequestService.listMyRequests(currentEmail());
    }

    @GetMapping("/my/records")
    @PreAuthorize("hasRole('USER')")
    public List<BorrowRequestResponse> myRecords() {
        return borrowRequestService.listBorrowRecords(currentEmail());
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('LIBRARIAN','ADMIN')")
    public List<BorrowRequestResponse> listAll(@RequestParam(value = "status", required = false) String status) {
        return borrowRequestService.listAll(status);
    }

    @PostMapping("/{id}/approve")
    @PreAuthorize("hasAnyRole('LIBRARIAN','ADMIN')")
    public BorrowRequestResponse approve(@PathVariable Integer id,
                                         @RequestBody(required = false) BorrowRequestDecisionRequest request) {
        return borrowRequestService.approve(id, currentEmail(), request);
    }

    @PostMapping("/{id}/reject")
    @PreAuthorize("hasAnyRole('LIBRARIAN','ADMIN')")
    public BorrowRequestResponse reject(@PathVariable Integer id,
                                        @RequestBody(required = false) BorrowRequestDecisionRequest request) {
        return borrowRequestService.reject(id, currentEmail(), request);
    }

    private String currentEmail() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        return authentication != null ? authentication.getName() : null;
    }
}
