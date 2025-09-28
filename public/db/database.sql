-- Database schema for Fun Friday Chat Application
-- Run this script to create the database and tables

CREATE DATABASE IF NOT EXISTS fun_friday_chat;
USE fun_friday_chat;

-- Users table
CREATE TABLE IF NOT EXISTS users (
    id INT PRIMARY KEY AUTO_INCREMENT,
    username VARCHAR(50) UNIQUE NOT NULL,
    display_name VARCHAR(100) NOT NULL,
    avatar_url VARCHAR(255) DEFAULT 'https://via.placeholder.com/40x40/cccccc/666666?text=A',
    is_anonymous BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Groups table
CREATE TABLE IF NOT EXISTS groups (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    avatar_url VARCHAR(255) DEFAULT 'https://via.placeholder.com/40x40/cccccc/666666?text=G',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Group members table
CREATE TABLE IF NOT EXISTS group_members (
    id INT PRIMARY KEY AUTO_INCREMENT,
    group_id INT NOT NULL,
    user_id INT NOT NULL,
    joined_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (group_id) REFERENCES groups(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    UNIQUE KEY unique_group_user (group_id, user_id)
);

-- Messages table
CREATE TABLE IF NOT EXISTS messages (
    id INT PRIMARY KEY AUTO_INCREMENT,
    group_id INT NOT NULL,
    user_id INT NOT NULL,
    content TEXT NOT NULL,
    message_type ENUM('text', 'image', 'file') DEFAULT 'text',
    is_read BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (group_id) REFERENCES groups(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_group_created (group_id, created_at)
);

-- Insert sample data
INSERT INTO groups (name, description, avatar_url) VALUES 
('Fun Friday Group', 'Weekly fun activities and discussions', 'https://via.placeholder.com/40x40/cccccc/666666?text=F');

INSERT INTO users (username, display_name, avatar_url, is_anonymous) VALUES 
('anonymous1', 'Anonymous', 'https://via.placeholder.com/40x40/cccccc/666666?text=A', TRUE),
('anonymous2', 'Anonymous', 'https://via.placeholder.com/40x40/cccccc/666666?text=A', TRUE),
('kirtidan', 'Kirtidan Gadhvi', 'https://via.placeholder.com/40x40/cccccc/666666?text=K', FALSE),
('abhay', 'Abhay Shukla', 'https://via.placeholder.com/40x40/cccccc/666666?text=A', FALSE);

-- Add all users to the Fun Friday Group
INSERT INTO group_members (group_id, user_id) VALUES 
(1, 1), (1, 2), (1, 3), (1, 4);

-- Insert sample messages
INSERT INTO messages (group_id, user_id, content, created_at) VALUES 
(1, 1, 'Someone order Bornvita!!', '2020-08-20 11:35:00'),
(1, 2, 'hahahahah!!', '2020-08-20 11:38:00'),
(1, 1, 'I\'m Excited For this Event! Ho-Ho', '2020-08-20 11:56:00'),
(1, 3, 'We have Surprise For you!!', '2020-08-20 12:35:00');
