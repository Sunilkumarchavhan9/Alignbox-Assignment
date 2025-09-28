const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const { Pool } = require('pg');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Database connection using DATABASE_URL (Neon/PostgreSQL)
let pool = null;

if (process.env.DATABASE_URL) {
  pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: { rejectUnauthorized: false }
  });
  console.log('Database connected via DATABASE_URL');
} else {
  console.log('No DATABASE_URL found - running in demo mode');
}

// Store active users
const activeUsers = new Map();

// Routes
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Get group messages
app.get('/api/groups/:groupId/messages', async (req, res) => {
  try {
    const { groupId } = req.params;
    
    if (!pool) {
      const demoMessages = [
        {
          id: 1,
          group_id: 1,
          user_id: 1,
          content: 'Someone order Bornvita!!',
          display_name: 'Anonymous',
          avatar_url: 'https://ui-avatars.com/api/?name=Anonymous&size=40&background=6366f1&color=fff&bold=true',
          is_anonymous: true,
          created_at: '2020-08-20T11:35:00.000Z'
        },
        {
          id: 2,
          group_id: 1,
          user_id: 2,
          content: 'hahahahah!!',
          display_name: 'Anonymous',
          avatar_url: 'https://ui-avatars.com/api/?name=Anonymous&size=40&background=8b5cf6&color=fff&bold=true',
          is_anonymous: true,
          created_at: '2020-08-20T11:38:00.000Z'
        },
        {
          id: 3,
          group_id: 1,
          user_id: 1,
          content: 'I\'m Excited For this Event! Ho-Ho',
          display_name: 'Anonymous',
          avatar_url: 'https://ui-avatars.com/api/?name=Anonymous&size=40&background=6366f1&color=fff&bold=true',
          is_anonymous: true,
          created_at: '2020-08-20T11:56:00.000Z'
        },
        {
          id: 4,
          group_id: 1,
          user_id: 3,
          content: 'We have Surprise For you!!',
          display_name: 'Kirtidan Gadhvi',
          avatar_url: 'https://ui-avatars.com/api/?name=Kirtidan%20Gadhvi&size=40&background=10b981&color=fff&bold=true',
          is_anonymous: false,
          created_at: '2020-08-20T12:35:00.000Z'
        }
      ];
      return res.json(demoMessages);
    }
    
    const result = await pool.query(`
      SELECT m.*, u.display_name, u.avatar_url, u.is_anonymous
      FROM messages m
      JOIN users u ON m.user_id = u.id
      WHERE m.group_id = $1
      ORDER BY m.created_at ASC
    `, [groupId]);
    
    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching messages:', error);
    res.status(500).json({ error: 'Failed to fetch messages' });
  }
});

// Get group info
app.get('/api/groups/:groupId', async (req, res) => {
  try {
    const { groupId } = req.params;
    
    if (!pool) {
      return res.json({
        id: 1,
        name: 'Fun Friday Group',
        description: 'Weekly fun activities and discussions',
        avatar_url: 'https://ui-avatars.com/api/?name=Fun%20Friday%20Group&size=40&background=f59e0b&color=fff&bold=true'
      });
    }
    
    const result = await pool.query(
      'SELECT * FROM groups WHERE id = $1',
      [groupId]
    );
    
    res.json(result.rows[0] || null);
  } catch (error) {
    console.error('Error fetching group:', error);
    res.status(500).json({ error: 'Failed to fetch group' });
  }
});

// Create new user (for anonymous users)
app.post('/api/users', async (req, res) => {
  try {
    const { username, display_name, is_anonymous = true } = req.body;
    
    console.log('Creating user:', { username, display_name, is_anonymous });
    
    if (!pool) {
      const initials = display_name.split(' ').map(name => name.charAt(0).toUpperCase()).join('').slice(0, 2);
      const demoUser = {
        id: Math.floor(Math.random() * 1000) + 100,
        username: username,
        display_name: display_name,
        is_anonymous: is_anonymous,
        avatar_url: `https://ui-avatars.com/api/?name=${encodeURIComponent(display_name)}&size=40&background=random&color=fff&bold=true`
      };
      console.log('Demo user created:', demoUser);
      return res.json(demoUser);
    }
    
    let result;
    try {
      const avatarUrl = `https://ui-avatars.com/api/?name=${encodeURIComponent(display_name)}&size=40&background=random&color=fff&bold=true`;
      result = await pool.query(
        'INSERT INTO users (username, display_name, is_anonymous, avatar_url) VALUES ($1, $2, $3, $4) RETURNING *',
        [username, display_name, is_anonymous, avatarUrl]
      );
      console.log('Database user created:', result.rows[0]);
    } catch (error) {
      if (error.code === '23505' && error.constraint === 'users_username_key') {
        console.log('Username already exists, finding existing user');
        result = await pool.query(
          'SELECT * FROM users WHERE username = $1',
          [username]
        );
        console.log('Found existing user:', result.rows[0]);
      } else {
        throw error;
      }
    }
    
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error creating user:', error);
    res.status(500).json({ 
      error: 'Failed to create user',
      details: error.message 
    });
  }
});

// Socket.io connection handling
io.on('connection', (socket) => {
  console.log('User connected:', socket.id);

  // Join group
  socket.on('join-group', async (data) => {
    const { groupId, userId } = data;
    socket.join(`group-${groupId}`);
    activeUsers.set(socket.id, { userId, groupId });
    
    // Notify others in the group
    socket.to(`group-${groupId}`).emit('user-joined', {
      userId,
      socketId: socket.id
    });
  });

  // Send message
  socket.on('send-message', async (data) => {
    try {
      const { groupId, userId, content } = data;
      
      if (!pool) {
        const demoMessage = {
          id: Math.floor(Math.random() * 1000) + 200,
          group_id: groupId,
          user_id: userId,
          content: content,
          display_name: 'You',
          avatar_url: 'https://ui-avatars.com/api/?name=You&size=40&background=ef4444&color=fff&bold=true',
          is_anonymous: false,
          created_at: new Date().toISOString()
        };
        
        io.to(`group-${groupId}`).emit('new-message', demoMessage);
        return;
      }
      
      const result = await pool.query(
        'INSERT INTO messages (group_id, user_id, content) VALUES ($1, $2, $3) RETURNING *',
        [groupId, userId, content]
      );
      
      const messageResult = await pool.query(`
        SELECT m.*, u.display_name, u.avatar_url, u.is_anonymous
        FROM messages m
        JOIN users u ON m.user_id = u.id
        WHERE m.id = $1
      `, [result.rows[0].id]);
      
      io.to(`group-${groupId}`).emit('new-message', messageResult.rows[0]);
    } catch (error) {
      console.error('Error sending message:', error);
      socket.emit('error', { message: 'Failed to send message' });
    }
  });

  // Handle typing indicator
  socket.on('typing', (data) => {
    socket.to(`group-${data.groupId}`).emit('user-typing', {
      userId: data.userId,
      isTyping: data.isTyping
    });
  });

  // Handle disconnect
  socket.on('disconnect', () => {
    const userInfo = activeUsers.get(socket.id);
    if (userInfo) {
      socket.to(`group-${userInfo.groupId}`).emit('user-left', {
        userId: userInfo.userId,
        socketId: socket.id
      });
      activeUsers.delete(socket.id);
    }
    console.log('User disconnected:', socket.id);
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`Database: ${process.env.DATABASE_URL ? 'Connected via DATABASE_URL' : 'No database configured'}`);
});
