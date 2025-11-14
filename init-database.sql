-- Create database if it does not exist
CREATE DATABASE IF NOT EXISTS library_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- Switch to the database
USE library_db;

-- Create books table
CREATE TABLE IF NOT EXISTS books (
    id INT PRIMARY KEY AUTO_INCREMENT,
    title VARCHAR(255) NOT NULL,
    author VARCHAR(100) NOT NULL,
    isbn VARCHAR(50) UNIQUE,
    publisher VARCHAR(100),
    publish_date DATE,
    status VARCHAR(20) DEFAULT 'AVAILABLE',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Insert initial data
INSERT INTO books (title, author, isbn, publisher, publish_date, status) VALUES
('Thinking in Java', 'Bruce Eckel', '9787111213826', 'China Machine Press', '2007-06-01', 'AVAILABLE'),
('Understanding the JVM', 'Zhou Zhiming', '9787111421900', 'China Machine Press', '2013-01-01', 'AVAILABLE'),
('Spring Boot in Practice', 'Wang Yunfei', '9787115417305', 'People''s Posts and Telecom Press', '2016-04-01', 'AVAILABLE'),
('MySQL Crash Course', 'Ben Forta', '9787115191120', 'People''s Posts and Telecom Press', '2009-01-01', 'AVAILABLE'),
('Design Patterns', 'Gang of Four', '9787111075776', 'China Machine Press', '2007-04-01', 'AVAILABLE')
ON DUPLICATE KEY UPDATE title=title;


