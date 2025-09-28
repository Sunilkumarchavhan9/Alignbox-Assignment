const { Pool } = require('pg');
require('dotenv').config();

async function quickSetup() {
  console.log('Quick Database Setup Helper');
  console.log('================================');
  
  if (!process.env.DATABASE_URL || process.env.DATABASE_URL.includes('localhost')) {
    console.log('No valid DATABASE_URL found in .env file');
    console.log('');
    console.log('To get a free database quickly:');
    console.log('');
    console.log('1. Go to: https://console.neon.tech/');
    console.log('2. Sign up with GitHub (free)');
    console.log('3. Click "Create Project"');
    console.log('4. Name: fun-friday-chat');
    console.log('5. Choose region closest to you');
    console.log('6. Click "Create Project"');
    console.log('7. Copy your DATABASE_URL from Connection Details');
    console.log('8. Update your .env file with the real URL');
    console.log('');
    console.log('Your DATABASE_URL should look like:');
    console.log('   postgresql://username:password@ep-xxx-xxx.us-east-1.aws.neon.tech/neondb?sslmode=require');
    console.log('');
    console.log('After updating .env, run: npm run migrate');
    return;
  }

  console.log('Testing your DATABASE_URL...');
  console.log(`URL: ${process.env.DATABASE_URL.replace(/\/\/.*@/, '//***:***@')}`);
  
  const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false
  });

  try {
    const client = await pool.connect();
    console.log('Database connection successful!');
    
    const result = await client.query('SELECT version()');
    console.log(`PostgreSQL version: ${result.rows[0].version.split(' ')[0]}`);
    
    client.release();
    await pool.end();
    
    console.log('');
    console.log('Ready to run migration!');
    console.log('Run: npm run migrate');
    
  } catch (error) {
    console.error('Database connection failed:', error.message);
    console.log('');
    console.log('Common issues:');
    console.log('   - Check if DATABASE_URL is correct');
    console.log('   - Make sure the database server is running');
    console.log('   - Verify your credentials');
    console.log('   - Check if the database exists');
  }
}

quickSetup().catch(console.error);
