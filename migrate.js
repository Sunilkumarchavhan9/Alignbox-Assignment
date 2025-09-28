const { Pool } = require('pg');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

async function runMigration() {
  const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false
  });

  try {
    console.log('Starting database migration...');
    console.log(`Connecting to: ${process.env.DATABASE_URL ? 'Database via DATABASE_URL' : 'No database configured'}`);

    const sqlFile = path.join(__dirname, 'database.sql');
    const sqlContent = fs.readFileSync(sqlFile, 'utf8');

    const statements = sqlContent
      .split(';')
      .map(stmt => stmt.trim())
      .filter(stmt => stmt.length > 0 && !stmt.startsWith('--'));

    console.log(`Found ${statements.length} SQL statements to execute`);

    for (let i = 0; i < statements.length; i++) {
      const statement = statements[i];
      if (statement.trim()) {
        try {
          console.log(`Executing statement ${i + 1}/${statements.length}...`);
          await pool.query(statement);
          console.log(`Statement ${i + 1} executed successfully`);
        } catch (error) {
          if (error.message.includes('already exists') || error.message.includes('ON CONFLICT')) {
            console.log(`Statement ${i + 1} skipped (already exists): ${error.message.split('\n')[0]}`);
          } else {
            console.error(`Error in statement ${i + 1}:`, error.message);
            throw error;
          }
        }
      }
    }

    console.log('Migration completed successfully!');
    
    const tablesResult = await pool.query(`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public' 
      ORDER BY table_name
    `);
    
    console.log('Created tables:');
    tablesResult.rows.forEach(row => {
      console.log(`   - ${row.table_name}`);
    });

    const usersCount = await pool.query('SELECT COUNT(*) FROM users');
    const groupsCount = await pool.query('SELECT COUNT(*) FROM groups');
    const messagesCount = await pool.query('SELECT COUNT(*) FROM messages');
    
    console.log('Sample data:');
    console.log(`   - Users: ${usersCount.rows[0].count}`);
    console.log(`   - Groups: ${groupsCount.rows[0].count}`);
    console.log(`   - Messages: ${messagesCount.rows[0].count}`);

  } catch (error) {
    console.error('Migration failed:', error.message);
    process.exit(1);
  } finally {
    await pool.end();
    console.log('Database connection closed');
  }
}

if (require.main === module) {
  runMigration().catch(console.error);
}

module.exports = { runMigration };
