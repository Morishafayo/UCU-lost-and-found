CREATE DATABASE IF NOT EXISTS ucu_lost_and_found;
USE ucu_lost_and_found;

CREATE TABLE IF NOT EXISTS users (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  name          VARCHAR(100) NOT NULL,
  email         VARCHAR(150) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role          ENUM('student', 'admin') NOT NULL DEFAULT 'student',
  created_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS items (
  id              INT AUTO_INCREMENT PRIMARY KEY,
  user_id         INT NOT NULL,
  type            ENUM('lost', 'found') NOT NULL,
  title           VARCHAR(150) NOT NULL,
  category        VARCHAR(60)  NOT NULL,
  description     TEXT NOT NULL,
  private_details TEXT NULL,
  item_date       DATE NOT NULL,
  location        VARCHAR(100) NOT NULL,
  photo           VARCHAR(255) NULL,
  status          ENUM('open', 'returned') NOT NULL DEFAULT 'open',
  created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id)
);

CREATE TABLE IF NOT EXISTS claims (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  item_id     INT NOT NULL,
  claimant_id INT NOT NULL,
  evidence    TEXT NOT NULL,
  status      ENUM('pending', 'approved', 'rejected') NOT NULL DEFAULT 'pending',
  admin_reason TEXT NULL,
  created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  -- Database-level guard: only one approved claim per item
  approved_item_id INT GENERATED ALWAYS AS (CASE WHEN status = 'approved' THEN item_id ELSE NULL END) STORED,
  UNIQUE KEY one_approved_claim_per_item (approved_item_id),
  FOREIGN KEY (item_id) REFERENCES items(id),
  FOREIGN KEY (claimant_id) REFERENCES users(id)
);

-- Make one user an administrator (change the email, then run this once):
-- UPDATE users SET role = 'admin' WHERE email = 'admin@ucu.ac.ug';