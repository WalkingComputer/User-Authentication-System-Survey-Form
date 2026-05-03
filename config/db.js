// =====================================================
// Database Connection Configuration
// Uses mysql2 with promise-based connection pool
// =====================================================

const mysql = require('mysql2/promise');
require('dotenv').config();

// Create a connection pool for efficient DB access
const pool = mysql.createPool({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'lab_assignment_db',
    port: process.env.DB_PORT || 3306,
    waitForConnections: true,
    connectionLimit: 10,        // Max simultaneous connections
    queueLimit: 0               // Unlimited queue
});

// Test the database connection on startup
async function testConnection() {
    try {
        const connection = await pool.getConnection();
        console.log('✅ MySQL Database connected successfully!');
        connection.release();
    } catch (error) {
        console.error('❌ Database connection failed:', error.message);
        console.error('   Make sure MySQL is running and credentials in .env are correct.');
    }
}

testConnection();

module.exports = pool;
