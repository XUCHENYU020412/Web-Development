# Database Setup Guide

## MySQL Service Status

✅ MySQL service is running (service name: MySQL80)

## Ways to Create the Database

### Option 1: MySQL Workbench (recommended)
1. Open MySQL Workbench
2. Connect to the local server (localhost:3306)
3. Sign in as root (use the password configured during installation)
4. Execute the SQL statements in `init-database.sql`

### Option 2: Command Line (when MySQL is on the PATH)

```bash
# Locate the MySQL bin directory (commonly C:\Program Files\MySQL\MySQL Server 8.0\bin)
cd "C:\Program Files\MySQL\MySQL Server 8.0\bin"

# Connect to MySQL (you will be prompted for the password)
mysql -u root -p

# Execute the SQL script
source C:\Users\Rancy\IdeaProjects\library_management\init-database.sql
```

### Option 3: PowerShell (when MySQL is on the PATH)

```powershell
# Execute the script
mysql -u root -p < init-database.sql
```

### Option 4: Manual creation
1. Open MySQL Workbench or any MySQL client
2. Connect to the MySQL server
3. Execute:

```sql
CREATE DATABASE IF NOT EXISTS library_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

4. When the application starts, it will create tables and seed data automatically (handled by `DatabaseInitializer`).

> Seed data includes one system administrator, one librarian, and one reader (all with password 1234).

## Verify Configuration

Update `src/main/resources/application.yml`:

```yaml
spring:
  datasource:
    url: jdbc:mysql://localhost:3306/library_db?useUnicode=true&characterEncoding=utf8&useSSL=false&serverTimezone=UTC
    username: root
    password: 1234
```

**Important:** If the root password changes, update the `password` value accordingly.

## Default Accounts

| Role | Email | Password |
| --- | --- | --- |
| System Administrator | admin@example.com | 1234 |
| Librarian | librarian@example.com | 1234 |
| Reader | user@example.com | 1234 |

Readers can register new accounts from the frontend sign-up page.

## Validate the Connection

After startup, successful initialization will show:
- ✅ Tables already exist, skipping initialization
- ✅ Database initialization complete

Failure messages include:
- ❌ Database initialization failed
- ⚠️ DataSource not configured

## Common Issues

### Issue 1: Access denied for user 'root'@'localhost'
**Fix:** Update the password in `application.yml` to match your MySQL root password.

### Issue 2: Unknown database 'library_db'
**Fix:** Create the database using one of the methods above.

### Issue 3: MySQL CLI not found
**Fix:** Use MySQL Workbench or another graphical client to run the SQL script.

