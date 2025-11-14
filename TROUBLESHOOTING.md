# Troubleshooting Guide

## Common Backend Startup Issues

### 1. Database Connection Errors

**Sample errors:**
```
Communications link failure
Access denied for user
Unknown database 'library_db'
```

**Fixes:**
1. Ensure the MySQL service is running.
2. Verify the database exists:
   ```sql
   CREATE DATABASE IF NOT EXISTS library_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
   ```
3. Confirm the settings in `application.yml`:
   - `username`: your MySQL username
   - `password`: your MySQL password
   - `url`: database host and port (default localhost:3306)

### 2. CORS Configuration Error

**Status:** Resolved by removing the conflict between `addAllowedOriginPattern("*")` and `setAllowCredentials(true)`.

### 3. MyBatis Mapper Not Found

**Sample error:**
```
Cannot find mapper xml file
```

**Fixes:**
- Ensure `src/main/resources/mapper/BookMapper.xml` exists.
- Verify the `mybatis.mapper-locations` setting in `application.yml`.

### 4. Database Initialization Failure

**Status:** Resolved by enabling `continue-on-error: true` and delegating timestamp columns to the database.

### 5. Port Already in Use

**Sample error:**
```
Port 8080 is already in use
```

**Fix:** Update `application.yml`:
```yaml
server:
  port: 8081  # or another free port
```

### 6. Login Shows “User not found” or “Incorrect password”

**Cause:** Wrong email, password, or role selection.

**Fixes:**
- Confirm the email exists in the `users` table.
- Choose the correct role (System Administrator / Librarian / Reader).
- Readers can re-register from the sign-up page.

### 7. Frontend Displays 403 (Forbidden)

**Cause:** Current role lacks permission.

**Fixes:**
- Only admins and librarians can add/edit/delete books.
- Only admins can manage users.
- Ensure frontend requests include the `Authorization` header (handled automatically by the app).

### 8. Book Endpoints Return 404

**Cause:** Backend not running or controllers not scanned.

**Fixes:**
- Confirm `gradlew.bat bootRun` completed successfully with no errors.
- Ensure the main class uses `@SpringBootApplication(scanBasePackages = {"com.example.library_management", "com.library"})`.

## Diagnostic Steps

1. **Verify MySQL connection:**
   ```bash
   mysql -u root -p
   SHOW DATABASES;
   ```

2. **Check logs:** Review console output after starting the app.

3. **Inspect database tables:**
   ```sql
   USE library_db;
   SHOW TABLES;
   SELECT * FROM books;
   ```

4. **Test APIs:**
   ```bash
   curl http://localhost:8080/api/books
   ```
   ```bash
   curl -H "Content-Type: application/json" -d '{"email":"admin@example.com","password":"1234","role":"ADMIN"}' http://localhost:8080/api/auth/login
   ```
   ```bash
   curl -H "Authorization: Bearer <token>" http://localhost:8080/api/users
   ```

## Resolved Issues

- ✅ CORS configuration compatibility
- ✅ Database timestamp handling
- ✅ Database initialization resilience
- ✅ MyBatis mapper XML loading
- ✅ Role-based login and registration
- ✅ JWT authentication flow

