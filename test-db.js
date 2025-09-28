const { Pool } = require('pg');
require('dotenv').config();

async function testConnection() {
  console.log('Testing database connection...');
  
  if (!process.env.DATABASE_URL) {
    console.error('DATABASE_URL not found in .env file');
    console.log('Please add your DATABASE_URL to the .env file');
    console.log('See MIGRATION_GUIDE.md for instructions');
    return;
  }

  console.log(`DATABASE_URL: ${process.env.DATABASE_URL.replace(/\/\/.*@/, '//***:***@')}`);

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
    
    console.log('Connection test completed successfully!');
    console.log('You can now run: npm run migrate');
    
  } catch (error) {
    console.error('Database connection failed:', error.message);
    console.log('\nTroubleshooting:');
    console.log('1. Check if your DATABASE_URL is correct');
    console.log('2. Make sure the database server is running');
    console.log('3. Verify your credentials');
    console.log('4. Check if the database exists');
    console.log('\nSee MIGRATION_GUIDE.md for detailed instructions');
  }
}

testConnection().catch(console.error);
