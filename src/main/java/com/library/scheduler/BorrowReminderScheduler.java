package com.library.scheduler;

import com.library.entity.Book;
import com.library.entity.BorrowRequest;
import com.library.entity.User;
import com.library.mapper.BookMapper;
import com.library.mapper.BorrowRequestMapper;
import com.library.mapper.UserMapper;
import com.library.service.MailService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import java.time.LocalDate;
import java.util.List;

@Component
public class BorrowReminderScheduler {

    private static final Logger LOGGER = LoggerFactory.getLogger(BorrowReminderScheduler.class);

    private final BorrowRequestMapper borrowRequestMapper;
    private final UserMapper userMapper;
    private final BookMapper bookMapper;
    private final MailService mailService;

    public BorrowReminderScheduler(BorrowRequestMapper borrowRequestMapper,
                                   UserMapper userMapper,
                                   BookMapper bookMapper,
                                   MailService mailService) {
        this.borrowRequestMapper = borrowRequestMapper;
        this.userMapper = userMapper;
        this.bookMapper = bookMapper;
        this.mailService = mailService;
    }

    @Scheduled(cron = "0 0 * * * *")
    public void sendDueSoonReminders() {
        if (!mailService.isEnabled()) {
            return;
        }
        LocalDate today = LocalDate.now();
        LocalDate tomorrow = today.plusDays(1);
        List<BorrowRequest> dueSoonBorrows = borrowRequestMapper.findDueSoonBorrows(today, tomorrow);
        if (dueSoonBorrows.isEmpty()) {
            return;
        }

        for (BorrowRequest borrowRequest : dueSoonBorrows) {
            try {
                User user = userMapper.findById(borrowRequest.getUserId());
                Book book = bookMapper.findById(borrowRequest.getBookId());
                boolean sent = mailService.sendDueDateReminder(user, book, borrowRequest);
                if (sent) {
                    borrowRequestMapper.markReminderSent(borrowRequest.getId(), true);
                }
            } catch (Exception ex) {
                LOGGER.error("Failed to process reminder for request {}: {}", borrowRequest.getId(), ex.getMessage());
            }
        }
    }
}

