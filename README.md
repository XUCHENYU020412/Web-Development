# Library Management System

A full-stack library management system built with Spring Boot, MyBatis, MySQL, and React.

## Tech Stack

### Backend
- Spring Boot 3.5.7
- MyBatis 3.0.3
- MySQL
- Java 21

### Frontend
- React 18
- Axios
- Modern responsive CSS

## Quick Start

### 1. Prepare the Database
Ensure the MySQL service is running and create the database:

```sql
CREATE DATABASE IF NOT EXISTS library_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

### 2. Configure Database Credentials
Update `src/main/resources/application.yml` with your connection details:

```yaml
spring:
  datasource:
    url: jdbc:mysql://localhost:3306/library_db?useUnicode=true&characterEncoding=utf8&useSSL=false&serverTimezone=UTC
    username: root  # Replace with your MySQL username
    password: 1234  # Replace with your MySQL password
```

### 3. Start the Backend

```bash
# Windows
gradlew.bat bootRun

# Linux / macOS
./gradlew bootRun
```

The backend will be available at http://localhost:8080.

### 4. Start the Frontend

```bash
cd frontend
npm install
npm start
```

The React app runs at http://localhost:3000 and automatically proxies API calls to the backend.

### 5. Test Accounts

The system ships with sample accounts. After signing in, the frontend stores the JWT token and includes it with subsequent requests (`Authorization: Bearer <token>`).

| Role | Email | Password |
| --- | --- | --- |
| System Administrator | admin@example.com | 1234 |
| Librarian | librarian@example.com | 1234 |
| Reader | user@example.com | 1234 |

Readers can also self-register through the sign-up page.

## Features

- ✅ Browse book catalog
- ✅ Add, edit, and delete books
- ✅ Search by title, author, ISBN, or publisher
- ✅ Role-based access: System Administrator / Librarian / Reader
- ✅ Admin management of librarians and readers
- ✅ Reader self-registration and authentication
- ✅ Librarian borrow/return approvals with automatic inventory updates
- ✅ Borrowing statistics ranked by total checkouts
- ✅ Responsive UI for desktop and mobile

## API Endpoints

All protected endpoints (everything except `GET /api/books`) require an `Authorization: Bearer <JWT>` header.

- `POST /api/auth/login` – Sign in with email, password, and role
- `POST /api/auth/register` – Register a new reader
- `GET /api/users` – Admin list users
- `POST /api/users` – Admin create librarian/reader
- `PUT /api/users/{id}` – Admin update user
- `DELETE /api/users/{id}` – Admin delete user
- `GET /api/users/roles` – List supported roles
- `POST /api/borrow-requests` – Reader submit borrow/return request
- `GET /api/borrow-requests/my` – Reader review personal requests
- `GET /api/borrow-requests` – Librarian review requests (filter by status)
- `POST /api/borrow-requests/{id}/approve` – Librarian approve
- `POST /api/borrow-requests/{id}/reject` – Librarian reject
- `GET /api/books/statistics/top-borrowed` – Librarian view borrowing stats
- `GET /api/books` – List all books
- `GET /api/books/{id}` – Get book by ID
- `POST /api/books` – Create book
- `PUT /api/books/{id}` – Update book
- `DELETE /api/books/{id}` – Delete book

## Project Structure

```
library_management/
├── src/
│   └── main/
│       ├── java/
│       │   └── com/
│       │       ├── example/library_management/  # Main Spring Boot application
│       │       └── library/                     # Business logic
│       │           ├── config/                  # Configuration classes
│       │           ├── controller/              # REST controllers
│       │           ├── entity/                  # Domain entities
│       │           ├── mapper/                  # MyBatis mappers
│       │           └── service/                 # Service layer
│       └── resources/
│           ├── mapper/                          # MyBatis XML files
│           ├── schema.sql                       # Database schema
│           └── data.sql                         # Seed data
└── frontend/                                    # React application
    ├── src/
    │   ├── components/                         # React components
    │   ├── services/                           # API wrappers
    │   └── App.js                              # Entry component
    └── package.json
```

## Development Notes

### Backend
- Main application: `LibraryManagementApplication.java`
- Book API: `com.library.controller.BookController`
- Auth & user APIs: `com.library.controller.AuthController`, `UserController`
- Services: `com.library.service.BookService`, `UserService`, `BorrowRequestService`
- Mappers: `com.library.mapper.BookMapper`, `UserMapper`, `BorrowRequestMapper`

### Frontend
- Components: `frontend/src/components/`
  - `BookCard`, `BookModal` – book management
  - `BorrowRequestModal` – reader requests
  - `Navbar`, `ProtectedRoute` – navigation & auth guard
- Services: `frontend/src/services/`
  - `bookService.js`
  - `userService.js`
  - `authService.js`
  - `borrowRequestService.js`
- Pages: `frontend/src/pages/` (e.g., `BookManagementPage`, `BorrowApprovalPage`, `BorrowStatisticsPage`, `BorrowRecordsPage`)
- Styles: `frontend/src/index.css`

## Production Build

### Frontend

```bash
cd frontend
npm run build
```

The compiled assets will be generated in `frontend/build` and can be served by Spring Boot (e.g., copy to `src/main/resources/static`).

### Backend

```bash
./gradlew build
```

The executable JAR will be available at `build/libs/`.

## Notes

1. Ensure the MySQL database exists and is running.
2. Confirm database credentials in `application.yml`.
3. On first launch the application runs `schema.sql` and `data.sql` to initialize tables and default data.
4. The development proxy forwards frontend API calls to `http://localhost:8080`.
5. For simplicity the demo uses a plain-text password encoder. Use BCrypt (or similar) and protect your JWT secret in production deployments.

