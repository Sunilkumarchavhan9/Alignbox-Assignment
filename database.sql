-- PostgreSQL Database schema for Fun Friday Chat Application
-- Run this script to create the database and tables in Neon/PostgreSQL

-- Users table
CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    display_name VARCHAR(100) NOT NULL,
    avatar_url VARCHAR(255) DEFAULT 'https://via.placeholder.com/40x40/cccccc/666666?text=A',
    is_anonymous BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Groups table
CREATE TABLE IF NOT EXISTS groups (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    avatar_url VARCHAR(255) DEFAULT 'https://via.placeholder.com/40x40/cccccc/666666?text=G',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Group members table
CREATE TABLE IF NOT EXISTS group_members (
    id SERIAL PRIMARY KEY,
    group_id INTEGER NOT NULL,
    user_id INTEGER NOT NULL,
    joined_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (group_id) REFERENCES groups(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    UNIQUE(group_id, user_id)
);

-- Messages table
CREATE TABLE IF NOT EXISTS messages (
    id SERIAL PRIMARY KEY,
    group_id INTEGER NOT NULL,
    user_id INTEGER NOT NULL,
    content TEXT NOT NULL,
    message_type VARCHAR(20) DEFAULT 'text' CHECK (message_type IN ('text', 'image', 'file')),
    is_read BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (group_id) REFERENCES groups(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_messages_group_created ON messages(group_id, created_at);
CREATE INDEX IF NOT EXISTS idx_group_members_group_id ON group_members(group_id);
CREATE INDEX IF NOT EXISTS idx_group_members_user_id ON group_members(user_id);

-- Insert sample data
INSERT INTO groups (name, description, avatar_url) VALUES 
('Fun Friday Group', 'Weekly fun activities and discussions', 'https://ui-avatars.com/api/?name=Fun%20Friday%20Group&size=40&background=f59e0b&color=fff&bold=true')
ON CONFLICT DO NOTHING;

INSERT INTO users (username, display_name, avatar_url, is_anonymous) VALUES
('anonymous1', 'Anonymous', 'https://ui-avatars.com/api/?name=Anonymous&size=40&background=6366f1&color=fff&bold=true', TRUE),
('anonymous2', 'Anonymous', 'https://ui-avatars.com/api/?name=Anonymous&size=40&background=8b5cf6&color=fff&bold=true', TRUE),
('kirtidan', 'Kirtidan Gadhvi', 'https://ui-avatars.com/api/?name=Kirtidan%20Gadhvi&size=40&background=10b981&color=fff&bold=true', FALSE),
('abhay', 'Abhay Shukla', 'https://ui-avatars.com/api/?name=Abhay%20Shukla&size=40&background=ef4444&color=fff&bold=true', FALSE)
ON CONFLICT (username) DO NOTHING;

-- Add all users to the Fun Friday Group
INSERT INTO group_members (group_id, user_id) VALUES 
(1, 1), (1, 2), (1, 3), (1, 4)
ON CONFLICT (group_id, user_id) DO NOTHING;

-- Insert sample messages
INSERT INTO messages (group_id, user_id, content, created_at) VALUES 
(1, 1, 'Someone order Bornvita!!', '2020-08-20 11:35:00'),
(1, 2, 'hahahahah!!', '2020-08-20 11:38:00'),
(1, 1, 'I''m Excited For this Event! Ho-Ho', '2020-08-20 11:56:00'),
(1, 3, 'We have Surprise For you!!', '2020-08-20 12:35:00')
ON CONFLICT DO NOTHING;