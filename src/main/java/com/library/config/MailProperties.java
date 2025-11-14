package com.library.config;

import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.stereotype.Component;

@Component
@ConfigurationProperties(prefix = "notifications.mail")
public class MailProperties {

    /**
     * Whether the reminder email feature is enabled.
     */
    private boolean enabled = true;

    /**
     * Default sender email address used for notifications.
     */
    private String from = "no-reply@library-system.local";

    /**
     * Subject used for due date reminder emails.
     */
    private String reminderSubject = "Library Borrow Reminder";

    public boolean isEnabled() {
        return enabled;
    }

    public void setEnabled(boolean enabled) {
        this.enabled = enabled;
    }

    public String getFrom() {
        return from;
    }

    public void setFrom(String from) {
        this.from = from;
    }

    public String getReminderSubject() {
        return reminderSubject;
    }

    public void setReminderSubject(String reminderSubject) {
        this.reminderSubject = reminderSubject;
    }
}

