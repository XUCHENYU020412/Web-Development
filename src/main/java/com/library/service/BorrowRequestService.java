package com.library.service;

import com.library.dto.BorrowRequestCreateRequest;
import com.library.dto.BorrowRequestDecisionRequest;
import com.library.dto.BorrowRequestResponse;
import com.library.entity.Book;
import com.library.entity.BorrowRequest;
import com.library.entity.User;
import com.library.mapper.BookMapper;
import com.library.mapper.BorrowRequestMapper;
import com.library.mapper.UserMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDate;
import java.util.List;
import java.util.Locale;
import java.util.stream.Collectors;

@Service
public class BorrowRequestService {

    private static final int BORROW_LIMIT = 5;
    private static final int BORROW_DURATION_DAYS = 30;

    @Autowired
    private BorrowRequestMapper borrowRequestMapper;

    @Autowired
    private BookMapper bookMapper;

    @Autowired
    private UserMapper userMapper;

    public BorrowRequestResponse createRequest(String email, BorrowRequestCreateRequest request) {
        User user = fetchUserByEmail(email);
        if (request == null || request.getBookId() == null || !StringUtils.hasText(request.getRequestType())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Missing required parameters.");
        }
        String type = normalizeType(request.getRequestType());

        BorrowRequest entity = new BorrowRequest();
        entity.setUserId(user.getId());
        entity.setRequestType(type);
        entity.setQuantity(1);
        entity.setExtended(Boolean.FALSE);
        entity.setNote(request.getNote());
        entity.setRelatedRequestId(request.getRelatedRequestId());
        entity.setReminderSent(Boolean.FALSE);

        if ("BORROW".equals(type)) {
            Book book = ensureBookExists(request.getBookId());
            if (borrowRequestMapper.countActiveBorrows(user.getId()) >= BORROW_LIMIT) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Borrowing limit reached (5 books). Please return a book before borrowing more.");
            }
            if (book.getInventory() == null || book.getInventory() <= 0) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Insufficient inventory for this book.");
            }
            entity.setBookId(book.getId());
            entity.setStatus("PENDING_BORROW");
            entity.setQuantity(request.getQuantity() == null || request.getQuantity() <= 0 ? 1 : request.getQuantity());
        } else if ("RETURN".equals(type)) {
            BorrowRequest borrowRecord = ensureOwnedBorrowRecord(user.getId(), request.getRelatedRequestId());
            if (!"BORROWED".equals(borrowRecord.getStatus()) && !"EXTENDED".equals(borrowRecord.getStatus())) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Return requests are not allowed for the current status.");
            }
            entity.setBookId(borrowRecord.getBookId());
            entity.setQuantity(borrowRecord.getQuantity());
            entity.setStatus("PENDING_RETURN");
            entity.setRelatedRequestId(borrowRecord.getId());
        } else { // EXTEND
            BorrowRequest borrowRecord = ensureOwnedBorrowRecord(user.getId(), request.getRelatedRequestId());
            if (!"BORROWED".equals(borrowRecord.getStatus())) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Extension requests are not allowed for the current status.");
            }
            if (Boolean.TRUE.equals(borrowRecord.getExtended())) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "This borrow has already been extended once.");
            }
            entity.setBookId(borrowRecord.getBookId());
            entity.setQuantity(borrowRecord.getQuantity());
            entity.setStatus("PENDING_EXTEND");
            entity.setRelatedRequestId(borrowRecord.getId());
        }

        borrowRequestMapper.insert(entity);
        Book book = ensureBookExists(entity.getBookId());
        return toResponse(entity, user, book, null);
    }

    public List<BorrowRequestResponse> listMyRequests(String email) {
        User user = fetchUserByEmail(email);
        return borrowRequestMapper.findByUserId(user.getId())
                .stream()
                .map(req -> toResponse(req, user, ensureBookExists(req.getBookId()), fetchUserByIdNullable(req.getProcessedBy())))
                .collect(Collectors.toList());
    }

    public List<BorrowRequestResponse> listBorrowRecords(String email) {
        User user = fetchUserByEmail(email);
        return borrowRequestMapper.findBorrowRecordsByUser(user.getId()).stream()
                .map(req -> toResponse(req, user, ensureBookExists(req.getBookId()), fetchUserByIdNullable(req.getProcessedBy())))
                .collect(Collectors.toList());
    }

    public List<BorrowRequestResponse> listAll(String status) {
        List<BorrowRequest> list;
        if (StringUtils.hasText(status)) {
            list = borrowRequestMapper.findByStatus(normalizeStatus(status));
        } else {
            list = borrowRequestMapper.findAll();
        }
        return list.stream()
                .map(req -> toResponse(req,
                        fetchUserById(req.getUserId()),
                        ensureBookExists(req.getBookId()),
                        fetchUserByIdNullable(req.getProcessedBy())))
                .collect(Collectors.toList());
    }

    @Transactional
    public BorrowRequestResponse approve(Integer id, String librarianEmail, BorrowRequestDecisionRequest decision) {
        BorrowRequest request = ensureRequestExists(id);
        User librarian = fetchUserByEmail(librarianEmail);
        if (!"LIBRARIAN".equalsIgnoreCase(librarian.getRole()) && !"ADMIN".equalsIgnoreCase(librarian.getRole())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Only librarians may approve requests.");
        }

        switch (request.getStatus()) {
            case "PENDING_BORROW":
                approveBorrow(request, librarian, decision);
                break;
            case "PENDING_RETURN":
                approveReturn(request, librarian, decision);
                break;
            case "PENDING_EXTEND":
                approveExtend(request, librarian, decision);
                break;
            default:
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "This request has already been processed.");
        }
        return toResponse(request,
                fetchUserById(request.getUserId()),
                ensureBookExists(request.getBookId()),
                librarian);
    }

    @Transactional
    public BorrowRequestResponse reject(Integer id, String librarianEmail, BorrowRequestDecisionRequest decision) {
        BorrowRequest request = ensureRequestExists(id);
        User librarian = fetchUserByEmail(librarianEmail);
        if (!"LIBRARIAN".equalsIgnoreCase(librarian.getRole()) && !"ADMIN".equalsIgnoreCase(librarian.getRole())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Only librarians may approve requests.");
        }
        if (!request.getStatus().startsWith("PENDING")) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "This request has already been processed.");
        }
        request.setStatus("REJECTED");
        request.setProcessedBy(librarian.getId());
        if (decision != null && StringUtils.hasText(decision.getNote())) {
            request.setNote(decision.getNote());
        }
        borrowRequestMapper.update(request);

        return toResponse(request,
                fetchUserById(request.getUserId()),
                ensureBookExists(request.getBookId()),
                librarian);
    }

    private void approveBorrow(BorrowRequest request, User librarian, BorrowRequestDecisionRequest decision) {
        Book book = ensureBookExists(request.getBookId());
        int quantity = request.getQuantity() == null || request.getQuantity() <= 0 ? 1 : request.getQuantity();
        if (book.getInventory() == null || book.getInventory() < quantity) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Insufficient inventory to approve this borrow.");
        }
        bookMapper.updateInventoryAndBorrowed(book.getId(),
                book.getInventory() - quantity,
                (book.getTotalBorrowed() == null ? 0 : book.getTotalBorrowed()) + quantity);
        request.setStatus("BORROWED");
        request.setProcessedBy(librarian.getId());
        request.setDueDate(LocalDate.now().plusDays(BORROW_DURATION_DAYS));
        request.setExtended(Boolean.FALSE);
        if (decision != null && StringUtils.hasText(decision.getNote())) {
            request.setNote(decision.getNote());
        }
        borrowRequestMapper.update(request);
    }

    private void approveReturn(BorrowRequest request, User librarian, BorrowRequestDecisionRequest decision) {
        BorrowRequest original = ensureRequestExists(request.getRelatedRequestId());
        if (!"BORROWED".equals(original.getStatus())
                && !"PENDING_RETURN".equals(original.getStatus())
                && !"EXTENDED".equals(original.getStatus())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "The current borrow status does not allow returns.");
        }
        Book book = ensureBookExists(request.getBookId());
        int quantity = original.getQuantity() == null || original.getQuantity() <= 0 ? 1 : original.getQuantity();
        bookMapper.updateInventoryAndBorrowed(book.getId(),
                (book.getInventory() == null ? 0 : book.getInventory()) + quantity,
                book.getTotalBorrowed() == null ? 0 : book.getTotalBorrowed());

        request.setStatus("RETURNED");
        request.setProcessedBy(librarian.getId());
        if (decision != null && StringUtils.hasText(decision.getNote())) {
            request.setNote(decision.getNote());
        }
        borrowRequestMapper.update(request);

        original.setStatus("RETURNED");
        borrowRequestMapper.update(original);

        borrowRequestMapper.updateStatusByRelated(original.getId(), "EXTEND", "EXTENDED", "RETURNED");
    }

    private void approveExtend(BorrowRequest request, User librarian, BorrowRequestDecisionRequest decision) {
        BorrowRequest original = ensureRequestExists(request.getRelatedRequestId());
        if (!"BORROWED".equals(original.getStatus()) && !"PENDING_EXTEND".equals(original.getStatus())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "The current borrow status does not allow extensions.");
        }
        if (Boolean.TRUE.equals(original.getExtended())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "This borrow has already been extended once.");
        }
        LocalDate baseDate = original.getDueDate() != null ? original.getDueDate() : LocalDate.now();
        LocalDate newDueDate = baseDate.plusDays(BORROW_DURATION_DAYS);
        original.setDueDate(newDueDate);
        original.setExtended(Boolean.TRUE);
        original.setStatus("EXTENDED");
        borrowRequestMapper.update(original);

        request.setStatus("EXTENDED");
        request.setProcessedBy(librarian.getId());
        request.setDueDate(newDueDate);
        request.setExtended(Boolean.TRUE);
        if (decision != null && StringUtils.hasText(decision.getNote())) {
            request.setNote(decision.getNote());
        }
        borrowRequestMapper.update(request);
    }

    private BorrowRequest ensureRequestExists(Integer id) {
        if (id == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Request ID is required.");
        }
        BorrowRequest request = borrowRequestMapper.findById(id);
        if (request == null) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Borrow request not found.");
        }
        return request;
    }

    private BorrowRequest ensureOwnedBorrowRecord(Integer userId, Integer requestId) {
        BorrowRequest request = ensureRequestExists(requestId);
        if (!request.getUserId().equals(userId)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "You cannot modify another user's borrow record.");
        }
        if (!"BORROW".equals(request.getRequestType())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid borrow record.");
        }
        return request;
    }

    private Book ensureBookExists(Integer bookId) {
        if (bookId == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Book not found.");
        }
        Book book = bookMapper.findById(bookId);
        if (book == null) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Book not found.");
        }
        return book;
    }

    private User fetchUserByEmail(String email) {
        User user = userMapper.findByEmail(email);
        if (user == null) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found.");
        }
        return user;
    }

    private User fetchUserById(Integer id) {
        User user = userMapper.findById(id);
        if (user == null) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found.");
        }
        return user;
    }

    private User fetchUserByIdNullable(Integer id) {
        if (id == null) {
            return null;
        }
        return userMapper.findById(id);
    }

    private String normalizeType(String type) {
        String normalized = type.trim().toUpperCase(Locale.ROOT);
        if (!normalized.equals("BORROW") && !normalized.equals("RETURN") && !normalized.equals("EXTEND")) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Unsupported request type.");
        }
        return normalized;
    }

    private String normalizeStatus(String status) {
        String normalized = status.trim().toUpperCase(Locale.ROOT);
        switch (normalized) {
            case "PENDING_BORROW":
            case "BORROWED":
            case "PENDING_RETURN":
            case "RETURNED":
            case "PENDING_EXTEND":
            case "EXTENDED":
            case "REJECTED":
                return normalized;
            default:
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Unsupported status value.");
        }
    }

    private BorrowRequestResponse toResponse(BorrowRequest request, User applicant, Book book, User processor) {
        String cycleStatus = determineCycleStatus(resolveRootBorrow(request));

        return new BorrowRequestResponse(
                request.getId(),
                applicant != null ? applicant.getId() : null,
                applicant != null ? applicant.getName() : null,
                book != null ? book.getId() : null,
                book != null ? book.getTitle() : null,
                request.getRequestType(),
                request.getStatus(),
                request.getQuantity(),
                request.getNote(),
                processor != null ? processor.getId() : request.getProcessedBy(),
                processor != null ? processor.getName() : null,
                request.getDueDate(),
                request.getExtended(),
                request.getRelatedRequestId(),
                request.getCreatedAt(),
                request.getUpdatedAt(),
                cycleStatus,
                isActionable(request)
        );
    }

    private boolean isActionable(BorrowRequest request) {
        if (request == null) {
            return false;
        }
        String type = request.getRequestType();
        String status = request.getStatus();
        return ("BORROW".equals(type) && "PENDING_BORROW".equals(status))
                || ("RETURN".equals(type) && "PENDING_RETURN".equals(status))
                || ("EXTEND".equals(type) && "PENDING_EXTEND".equals(status));
    }

    private BorrowRequest resolveRootBorrow(BorrowRequest request) {
        if (request == null) {
            return null;
        }
        if ("BORROW".equalsIgnoreCase(request.getRequestType())) {
            return request;
        }
        if (request.getRelatedRequestId() != null) {
            try {
                return ensureRequestExists(request.getRelatedRequestId());
            } catch (ResponseStatusException ignored) {
                return null;
            }
        }
        return null;
    }

    private String determineCycleStatus(BorrowRequest rootBorrow) {
        if (rootBorrow == null) {
            return null;
        }

        Integer rootId = rootBorrow.getId();
        if (rootId != null) {
            if (borrowRequestMapper.countByRelatedAndStatus(rootId, "RETURN", "PENDING_RETURN") > 0) {
                return "PENDING_RETURN";
            }
            if (borrowRequestMapper.countByRelatedAndStatus(rootId, "EXTEND", "PENDING_EXTEND") > 0) {
                return "PENDING_EXTEND";
            }
        }

        String rootStatus = rootBorrow.getStatus();
        if ("RETURNED".equals(rootStatus)) {
            return "RETURNED";
        }
        if ("EXTENDED".equals(rootStatus)) {
            return "EXTENDED";
        }
        if ("BORROWED".equals(rootStatus)) {
            return "BORROWED";
        }
        if ("PENDING_BORROW".equals(rootStatus)) {
            return "PENDING_BORROW";
        }
        return rootStatus;
    }
}
