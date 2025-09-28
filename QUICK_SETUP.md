# Quick Database Setup Options

## Option 1: Free Neon Database (Recommended - 2 minutes)

1. **Go to**: https://console.neon.tech/
2. **Sign up** with GitHub (free)
3. **Click "Create Project"**
4. **Name**: `fun-friday-chat`
5. **Click "Create Project"**
6. **Copy the DATABASE_URL** from Connection Details
7. **Update your .env file** with the real URL

## Option 2: Local PostgreSQL with Docker (5 minutes)

Run this command to start PostgreSQL locally:

```bash
docker run --name postgres-chat -e POSTGRES_PASSWORD=password -e POSTGRES_DB=fun_friday_chat -p 5432:5432 -d postgres:13
```

Then update your .env:
```env
DATABASE_URL=postgresql://postgres:password@localhost:5432/fun_friday_chat
```

## Option 3: Use Supabase (Alternative to Neon)

1. **Go to**: https://supabase.com/
2. **Sign up** and create new project
3. **Copy DATABASE_URL** from Settings > Database
4. **Update your .env file**

## After Getting DATABASE_URL

Once you have a working DATABASE_URL, run:

```bash
# Test connection
npm run test-db

# Run migration
npm run migrate

# Start the app
npm start
```

## Quick Test

If you want to test with a temporary database, I can help you set up a local one quickly!
