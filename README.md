# Fun Friday Group Chat

A real-time group chat application built with HTML, CSS, JavaScript, Node.js, and PostgreSQL (Neon). This application replicates the mobile chat interface design with features like anonymous messaging, real-time communication, and a clean modern UI.

## Features

- 🎯 **Real-time messaging** using Socket.io
- 👤 **Anonymous mode** for privacy
- 📱 **Mobile-responsive design** 
- 💬 **Group chat functionality**
- ⏰ **Message timestamps**
- 📷 **Attachment support** (UI ready)
- 🎨 **Modern UI/UX** matching the provided design
- ☁️ **Cloud database** using Neon PostgreSQL

## Prerequisites

Before running this application, make sure you have the following installed:

- **Node.js** (v14 or higher)
- **Neon Database Account** (free tier available)
- **npm** (comes with Node.js)

## Installation & Setup

### 1. Clone or Download the Project

```bash
# If you have git installed
git clone <repository-url>
cd fun-friday-chat

# Or simply download and extract the project files
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Database Setup

1. **Create a Neon Database**:
   - Go to [Neon Console](https://console.neon.tech/)
   - Create a new project
   - Copy your `DATABASE_URL` from the dashboard

2. **Configure Environment Variables**:
   ```bash
   # Copy the example file
   cp .env.example .env
   
   # Edit .env and add your DATABASE_URL
   DATABASE_URL=postgresql://username:password@ep-xxx-xxx.us-east-1.aws.neon.tech/neondb?sslmode=require
   ```

3. **Set up Database Schema**:
   - Go to your Neon dashboard
   - Open the SQL Editor
   - Copy and paste the contents of `database.sql`
   - Run the script to create tables and sample data

### 4. Run the Application

```bash
# Start the server
npm start

# Or for development with auto-restart
npm run dev
```

The server will start on `http://localhost:3000`

## Usage

1. **Open your browser** and navigate to `http://localhost:3000`
2. **Fill in the join form**:
   - Enter a username
   - Enter a display name
   - Choose whether to join as anonymous
3. **Start chatting** in the Fun Friday Group!

## Project Structure

```
fun-friday-chat/
├── public/
│   ├── index.html      # Main HTML file
│   ├── styles.css      # CSS styles
│   └── script.js       # Frontend JavaScript
├── server.js           # Node.js backend server
├── database.sql        # MySQL database schema
├── package.json        # Node.js dependencies
└── README.md          # This file
```

## API Endpoints

- `GET /` - Serves the main chat interface
- `GET /api/groups/:groupId/messages` - Get messages for a group
- `GET /api/groups/:groupId` - Get group information
- `POST /api/users` - Create a new user

## Socket.io Events

### Client to Server:
- `join-group` - Join a chat group
- `send-message` - Send a new message
- `typing` - Send typing indicator

### Server to Client:
- `new-message` - Receive new message
- `user-typing` - Receive typing indicator
- `user-joined` - User joined notification
- `user-left` - User left notification

## Database Schema

### Tables:
- **users** - User information and settings
- **groups** - Chat groups
- **group_members** - Group membership
- **messages** - Chat messages

## Customization

### Adding New Groups
1. Insert new group in the `groups` table
2. Add members to `group_members` table
3. Update `currentGroupId` in `script.js`

### Styling Changes
- Modify `public/styles.css` for UI changes
- The design is mobile-first and responsive

### Adding Features
- **File uploads**: Implement in `server.js` and update frontend
- **User authentication**: Add login/logout functionality
- **Message reactions**: Extend the messages table and UI

## Troubleshooting

### Common Issues:

1. **Database Connection Error**
   - Ensure MySQL is running
   - Check database credentials in `server.js`
   - Verify the database exists

2. **Port Already in Use**
   - Change the port in `server.js` (line with `const PORT`)
   - Or kill the process using port 3000

3. **Socket.io Connection Issues**
   - Check if the server is running
   - Verify firewall settings
   - Ensure no proxy is blocking WebSocket connections

4. **Messages Not Loading**
   - Check browser console for errors
   - Verify database has sample data
   - Check network tab for API call failures

## Development

### Adding New Features:
1. **Backend**: Add routes in `server.js` and database operations
2. **Frontend**: Update `script.js` for new functionality
3. **UI**: Modify `styles.css` and `index.html` as needed

### Testing:
- Test with multiple browser tabs/windows
- Test anonymous vs non-anonymous users
- Test on mobile devices

## Browser Support

- Chrome (recommended)
- Firefox
- Safari
- Edge
- Mobile browsers (iOS Safari, Chrome Mobile)

## License

MIT License - feel free to use this project for learning or commercial purposes.

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

---

**Enjoy chatting in your Fun Friday Group! 🎉**
