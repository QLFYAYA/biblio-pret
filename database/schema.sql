CREATE DATABASE IF NOT EXISTS biblio
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE biblio;

CREATE TABLE IF NOT EXISTS book (
  id              INT AUTO_INCREMENT PRIMARY KEY,
  title           VARCHAR(150) NOT NULL,
  author          VARCHAR(100) NOT NULL,
  isbn            VARCHAR(13)  NOT NULL,
  totalCopies     INT          NOT NULL,
  availableCopies INT          NOT NULL,
  CONSTRAINT uq_book_isbn UNIQUE (isbn),
  CONSTRAINT ck_book_total CHECK (totalCopies >= 1),
  CONSTRAINT ck_book_available CHECK (availableCopies BETWEEN 0 AND totalCopies)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS member (
  id        INT AUTO_INCREMENT PRIMARY KEY,
  firstName VARCHAR(100) NOT NULL,
  lastName  VARCHAR(100) NOT NULL,
  email     VARCHAR(255) NOT NULL,
  status    ENUM('ACTIVE', 'SUSPENDED') NOT NULL DEFAULT 'ACTIVE',
  CONSTRAINT uq_member_email UNIQUE (email)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS loan (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  bookId     INT          NOT NULL,
  memberId   INT          NOT NULL,
  borrowedAt DATETIME     NOT NULL,
  dueDate    DATETIME     NOT NULL,
  returnedAt DATETIME     NULL,
  penalty    DECIMAL(6,2) NOT NULL DEFAULT 0.00,
  CONSTRAINT fk_loan_book   FOREIGN KEY (bookId)   REFERENCES book(id)   ON DELETE RESTRICT,
  CONSTRAINT fk_loan_member FOREIGN KEY (memberId) REFERENCES member(id) ON DELETE RESTRICT,
  INDEX idx_loan_member_open (memberId, returnedAt),
  INDEX idx_loan_book_open (bookId, returnedAt)
) ENGINE=InnoDB;

CREATE USER IF NOT EXISTS 'biblio_user'@'localhost' IDENTIFIED BY 'CHANGEZ_MOI';
GRANT SELECT, INSERT, UPDATE, DELETE ON biblio.* TO 'biblio_user'@'localhost';
FLUSH PRIVILEGES;
