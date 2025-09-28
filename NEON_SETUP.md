# Neon Database Setup - Step by Step Guide

## Step 1: Create Neon Project

1. **Go to Neon Console**: https://console.neon.tech/
2. **Sign up/Login** with GitHub
3. **Click "Create Project"**
4. **Fill in details**:
   - Project name: `fun-friday-chat`
   - Database name: `neondb` (default)
   - Region: Choose closest to you
5. **Click "Create Project"**

## Step 2: Get Your DATABASE_URL

1. **In your Neon dashboard**, look for the **"Connection Details"** section
2. **Copy the connection string** - it looks like:
   ```
   postgresql://username:password@ep-xxx-xxx.us-east-1.aws.neon.tech/neondb?sslmode=require
   ```

## Step 3: Update Your .env File

1. **Open your `.env` file** in this project
2. **Replace the DATABASE_URL** with your actual Neon URL:
   ```env
   DATABASE_URL=postgresql://your_actual_neon_url_here
   PORT=3000
   NODE_ENV=development
   ```

## Step 4: Run Migration from Your Computer

Once you have the DATABASE_URL, run these commands:

```bash
# Test the connection
npm run test-db

# Run the migration
npm run migrate

# Start the application
npm start
```

## Alternative: Manual Setup in Neon SQL Editor

If you prefer to set up tables manually in Neon:

1. **Go to your Neon dashboard**
2. **Click on "SQL Editor"** tab
3. **Copy and paste** the contents of `database.sql` file
4. **Click "Run"** to execute the SQL

## What the Migration Does

The migration will create:
- ✅ `users` table (for chat users)
- ✅ `groups` table (for chat groups)
- ✅ `group_members` table (user-group relationships)
- ✅ `messages` table (chat messages)
- ✅ Sample data (Fun Friday Group + test messages)
- ✅ Proper indexes for performance

## Troubleshooting

### If you get "connection failed":
1. Check your DATABASE_URL is correct
2. Make sure you copied the full URL including `?sslmode=require`
3. Verify the database exists in Neon

### If you get "permission denied":
1. Make sure you're using the correct credentials from Neon
2. Check if your Neon project is active

### If migration fails:
1. Run `npm run test-db` first to verify connection
2. Check the error message for specific issues
3. You can also run the SQL manually in Neon's SQL Editor

## After Migration Success

Once migration is successful, you'll see:
```
🎉 Migration completed successfully!
📊 Created tables:
   - group_members
   - groups
   - messages
   - users
📈 Sample data:
   - Users: 4
   - Groups: 1
   - Messages: 4
```

Then you can start the chat application with `npm start`! 🚀
