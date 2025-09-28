# Database Migration Guide

## Option 1: Using Neon Database (Recommended)

### Step 1: Create Neon Database
1. Go to [Neon Console](https://console.neon.tech/)
2. Sign up/Login with GitHub
3. Click "Create Project"
4. Choose a project name (e.g., "fun-friday-chat")
5. Select a region close to you
6. Click "Create Project"

### Step 2: Get Your DATABASE_URL
1. In your Neon dashboard, go to the "Connection Details" tab
2. Copy the connection string (it looks like this):
   ```
   postgresql://username:password@ep-xxx-xxx.us-east-1.aws.neon.tech/neondb?sslmode=require
   ```

### Step 3: Update Your .env File
Replace the DATABASE_URL in your `.env` file with your actual Neon URL:
```env
DATABASE_URL=postgresql://your_actual_neon_url_here
PORT=3000
NODE_ENV=development
```

### Step 4: Run Migration
```bash
npm run migrate
```

## Option 2: Using Local PostgreSQL

### Step 1: Install PostgreSQL
- **Windows**: Download from [postgresql.org](https://www.postgresql.org/download/windows/)
- **macOS**: `brew install postgresql`
- **Linux**: `sudo apt-get install postgresql`

### Step 2: Create Database
```bash
# Connect to PostgreSQL
psql -U postgres

# Create database
CREATE DATABASE fun_friday_chat;

# Exit
\q
```

### Step 3: Update .env
```env
DATABASE_URL=postgresql://postgres:your_password@localhost:5432/fun_friday_chat
PORT=3000
NODE_ENV=development
```

### Step 4: Run Migration
```bash
npm run migrate
```

## Option 3: Using Docker PostgreSQL

### Step 1: Run PostgreSQL Container
```bash
docker run --name postgres-chat -e POSTGRES_PASSWORD=password -e POSTGRES_DB=fun_friday_chat -p 5432:5432 -d postgres:13
```

### Step 2: Update .env
```env
DATABASE_URL=postgresql://postgres:password@localhost:5432/fun_friday_chat
PORT=3000
NODE_ENV=development
```

### Step 3: Run Migration
```bash
npm run migrate
```

## Troubleshooting

### Common Issues:

1. **"password authentication failed"**
   - Check your DATABASE_URL credentials
   - Make sure the database exists

2. **"connection refused"**
   - Check if PostgreSQL is running
   - Verify the host and port in DATABASE_URL

3. **"database does not exist"**
   - Create the database first
   - Check the database name in DATABASE_URL

### Migration Commands:
- `npm run migrate` - Run migration
- `npm run migrate:reset` - Reset and run migration (if implemented)

### After Migration:
Once migration is successful, you can start the application:
```bash
npm start
```

The application will be available at `http://localhost:3000`
