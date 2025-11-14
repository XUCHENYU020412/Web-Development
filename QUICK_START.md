# Quick Start Guide

## ✅ MySQL Service Status
Your MySQL service is running (service name: **MySQL80**).

## 📝 Step 1: Create the Database
**Important:** Create the database before starting the application.

### Option 1: MySQL Workbench (recommended)
1. Open **MySQL Workbench**
2. Connect to `localhost:3306`
3. Sign in as **root** (use the password configured during installation)
4. Run:

```sql
CREATE DATABASE IF NOT EXISTS library_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

### Option 2: Command Line
If the MySQL CLI is on your PATH:

```bash
mysql -u root -p -e "CREATE DATABASE IF NOT EXISTS library_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"
```

## 🔧 Step 2: Verify Configuration
Update `src/main/resources/application.yml`:

```yaml
spring:
  datasource:
    username: root
    password: 1234
```

**Important:** Update `password` if your MySQL root password differs.

## 🚀 Step 3: Start the Application

```bash
./gradlew.bat bootRun
```

`DatabaseInitializer` will automatically:
- ✅ check whether the database exists
- ✅ create tables if needed
- ✅ insert seed data

## ✅ Confirm Successful Startup
You should see log messages similar to:

```
✅ Database 'library_db' is ready
✅ Database tables created successfully
✅ Seed data inserted successfully
✅ Database initialization complete
```

If tables already exist:

```
✅ Tables already exist. Skipping initialization.
```

### Default Accounts

| Role | Email | Password |
| --- | --- | --- |
| System Administrator | admin@example.com | 1234 |
| Librarian | librarian@example.com | 1234 |
| Reader | user@example.com | 1234 |

> Readers can self-register from the login page. After sign-in the frontend stores the JWT token and attaches `Authorization: Bearer <token>` to subsequent requests.

## ❌ Troubleshooting

### Error 1: Access denied for user 'root'@'localhost'
- **Cause:** Incorrect password
- **Fix:** Update the `password` value in `application.yml`

### Error 2: Unknown database 'library_db'
- **Cause:** Database not created
- **Fix:** Create the database using Option 1 or 2 above

### Error 3: Connection refused
- **Cause:** MySQL service not running
- **Fix:**

```powershell
# Check service status
Get-Service MySQL80

# Start service (requires administrator privileges)
net start MySQL80
```

## 📚 Next Steps

After the database is ready, start the frontend:

```bash
cd frontend
npm install
npm start
```

The React app launches at http://localhost:3000.

On the login page you can choose:
- **System Administrator** – manage librarians and readers (cannot self-register; redirected to user management after login)
- **Librarian** – manage books, approve borrow/return requests, review stats (cannot self-register; default page is book management)
- **Reader** – browse books, submit borrow/return requests, view personal history, and self-register

