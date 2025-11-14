-- Initial user seed data
INSERT INTO users (name, email, password, role)
VALUES
('System Administrator', 'admin@example.com', '1234', 'ADMIN'),
('Librarian', 'librarian@example.com', '1234', 'LIBRARIAN'),
('Reader', 'user@example.com', '1234', 'USER')
ON DUPLICATE KEY UPDATE
    name = VALUES(name),
    role = VALUES(role);

-- Initial book seed data
INSERT INTO books (title, author, isbn, publisher, publish_date, status, inventory, total_borrowed) VALUES
('Thinking in Java', 'Bruce Eckel', '9787111213826', 'China Machine Press', '2007-06-01', 'AVAILABLE', 5, 12),
('Understanding the JVM', 'Zhou Zhiming', '9787111421900', 'China Machine Press', '2013-01-01', 'AVAILABLE', 3, 20),
('Spring Boot in Practice', 'Wang Yunfei', '9787115417305', 'People\'s Posts and Telecom Press', '2016-04-01', 'AVAILABLE', 2, 8),
('MySQL Crash Course', 'Ben Forta', '9787115191120', 'People\'s Posts and Telecom Press', '2009-01-01', 'AVAILABLE', 4, 15),
('Design Patterns', 'Gang of Four', '9787111075776', 'China Machine Press', '2007-04-01', 'AVAILABLE', 6, 25)
ON DUPLICATE KEY UPDATE
    title = VALUES(title),
    author = VALUES(author),
    publisher = VALUES(publisher),
    publish_date = VALUES(publish_date),
    status = VALUES(status),
    inventory = VALUES(inventory),
    total_borrowed = VALUES(total_borrowed);

-- Initial borrow request sample data
INSERT INTO borrow_requests (user_id, book_id, request_type, status, quantity, due_date, extended)
SELECT u.id, b.id, 'BORROW', 'BORROWED', 1, DATE_ADD(CURDATE(), INTERVAL 30 DAY), 0
FROM users u
JOIN books b ON b.isbn = '9787111213826'
WHERE u.email = 'user@example.com'
  AND NOT EXISTS (
      SELECT 1 FROM borrow_requests br
      WHERE br.user_id = u.id AND br.book_id = b.id AND br.request_type = 'BORROW'
  );

