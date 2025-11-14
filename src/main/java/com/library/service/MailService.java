package com.library.service;

import com.library.config.MailProperties;
import com.library.entity.Book;
import com.library.entity.BorrowRequest;
import com.library.entity.User;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.lang.Nullable;
import org.springframework.mail.MailException;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.JavaMailSenderImpl;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;

import java.time.format.DateTimeFormatter;
import java.util.Locale;

@Service
public class MailService {

    private static final Logger LOGGER = LoggerFactory.getLogger(MailService.class);

    private final JavaMailSender mailSender;
    private final MailProperties mailProperties;

    private final DateTimeFormatter dateFormatter = DateTimeFormatter.ofPattern("MMMM d, yyyy", Locale.ENGLISH);

    @Autowired
    public MailService(@Nullable JavaMailSender mailSender, MailProperties mailProperties) {
        this.mailSender = mailSender;
        this.mailProperties = mailProperties;
    }

    public boolean isEnabled() {
        return mailProperties.isEnabled();
    }

    public boolean sendDueDateReminder(User user, Book book, BorrowRequest borrowRequest) {
        if (!mailProperties.isEnabled()) {
            return false;
        }
        if (user == null || !StringUtils.hasText(user.getEmail())) {
            LOGGER.warn("Skipping reminder email. Missing user or email address for borrow request {}", borrowRequest != null ? borrowRequest.getId() : null);
            return false;
        }
        if (!isMailSenderConfigured()) {
            LOGGER.warn("Mail sender is not configured. Unable to send reminder email to {}", user.getEmail());
            return false;
        }
        if (borrowRequest == null || borrowRequest.getDueDate() == null) {
            LOGGER.warn("Skipping reminder email for user {} because due date is missing.", user.getEmail());
            return false;
        }

        SimpleMailMessage message = new SimpleMailMessage();
        message.setFrom(mailProperties.getFrom());
        message.setTo(user.getEmail());
        message.setSubject(mailProperties.getReminderSubject());
        message.setText(buildReminderBody(user, book, borrowRequest));

        try {
            mailSender.send(message);
            LOGGER.info("Sent due date reminder email to {}", user.getEmail());
            return true;
        } catch (MailException ex) {
            LOGGER.error("Failed to send reminder email to {}: {}", user.getEmail(), ex.getMessage());
            return false;
        }
    }

    private boolean isMailSenderConfigured() {
        if (mailSender == null) {
            return false;
        }
        if (mailSender instanceof JavaMailSenderImpl senderImpl) {
            return StringUtils.hasText(senderImpl.getHost());
        }
        return true;
    }

    private String buildReminderBody(User user, Book book, BorrowRequest borrowRequest) {
        StringBuilder builder = new StringBuilder();
        builder.append("Hello ").append(user.getName() != null ? user.getName() : "reader").append(",\n\n");
        builder.append("This is a friendly reminder that the book ");
        if (book != null && StringUtils.hasText(book.getTitle())) {
            builder.append("'").append(book.getTitle()).append("'");
        } else {
            builder.append("you borrowed");
        }
        builder.append(" is due on ").append(dateFormatter.format(borrowRequest.getDueDate())).append(".\n");
        builder.append("Please submit a return request before the due date to avoid overdue status.\n\n");
        builder.append("Thank you,\n");
        builder.append("Library Management System");
        return builder.toString();
    }
}

