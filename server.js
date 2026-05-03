// =====================================================
// Server Entry Point
// Express server with session, CORS, and route mounting
// =====================================================

const express = require('express');
const session = require('express-session');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

// Import route modules
const authRoutes = require('./routes/auth');
const surveyRoutes = require('./routes/survey');

const app = express();
const PORT = process.env.PORT || 3000;

// =====================================================
// Middleware Configuration
// =====================================================

// Parse JSON request bodies
app.use(express.json());

// Parse URL-encoded form data
app.use(express.urlencoded({ extended: true }));

// Enable CORS for cross-origin requests
app.use(cors({
    origin: true,
    credentials: true
}));

// Session configuration for user authentication
app.use(session({
    secret: process.env.SESSION_SECRET || 'default_secret_key',
    resave: false,
    saveUninitialized: false,
    cookie: {
        secure: false,          // Set to true in production with HTTPS
        httpOnly: true,
        maxAge: 24 * 60 * 60 * 1000  // 24 hours session lifetime
    }
}));

// Serve static files from the 'public' directory
app.use(express.static(path.join(__dirname, 'public')));

// =====================================================
// API Routes
// =====================================================

// Authentication routes (login, signup, forgot password, etc.)
app.use('/api/auth', authRoutes);

// Survey form routes (submit, get responses)
app.use('/api/survey', surveyRoutes);

// =====================================================
// Page Routes - Serve HTML pages
// =====================================================

// Root route redirects to login page
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// =====================================================
// 404 Handler
// =====================================================
app.use((req, res) => {
    res.status(404).json({ 
        success: false, 
        message: 'Route not found' 
    });
});

// =====================================================
// Start Server
// =====================================================
app.listen(PORT, () => {
    console.log('═══════════════════════════════════════════');
    console.log(`🚀 Server running at http://localhost:${PORT}`);
    console.log(`📁 Serving static files from /public`);
    console.log(`🔐 Auth API: /api/auth/*`);
    console.log(`📋 Survey API: /api/survey/*`);
    console.log('═══════════════════════════════════════════');
});
