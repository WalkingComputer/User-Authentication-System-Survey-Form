// =====================================================
// Authentication Routes
// Handles: Signup, Login, Logout, Forgot Password, Reset
// =====================================================

const express = require('express');
const router = express.Router();
const bcrypt = require('bcrypt');
const db = require('../config/db');

// =====================================================
// POST /api/auth/signup
// Register a new user with hashed password
// =====================================================
router.post('/signup', async (req, res) => {
    try {
        const { username, email, password } = req.body;

        // Validation: Check for empty fields
        if (!username || !email || !password) {
            return res.status(400).json({ 
                success: false, 
                message: 'All fields are required.' 
            });
        }

        // Validation: Username length
        if (username.length < 3 || username.length > 50) {
            return res.status(400).json({ 
                success: false, 
                message: 'Username must be between 3 and 50 characters.' 
            });
        }

        // Validation: Email format
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            return res.status(400).json({ 
                success: false, 
                message: 'Please enter a valid email address.' 
            });
        }

        // Validation: Password strength (min 8 chars, 1 uppercase, 1 number)
        const passwordRegex = /^(?=.*[A-Z])(?=.*\d).{8,}$/;
        if (!passwordRegex.test(password)) {
            return res.status(400).json({ 
                success: false, 
                message: 'Password must be at least 8 characters with 1 uppercase letter and 1 number.' 
            });
        }

        // Check if username or email already exists
        const [existingUsers] = await db.query(
            'SELECT id FROM users WHERE username = ? OR email = ?',
            [username, email]
        );

        if (existingUsers.length > 0) {
            return res.status(409).json({ 
                success: false, 
                message: 'Username or email already registered.' 
            });
        }

        // Hash the password using bcrypt (10 salt rounds)
        const saltRounds = 10;
        const hashedPassword = await bcrypt.hash(password, saltRounds);

        // Insert the new user into the database
        await db.query(
            'INSERT INTO users (username, email, password) VALUES (?, ?, ?)',
            [username, email, hashedPassword]
        );

        console.log(`✅ New user registered: ${username} (${email})`);

        res.status(201).json({ 
            success: true, 
            message: 'Account created successfully! Please login.' 
        });

    } catch (error) {
        console.error('Signup error:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Server error. Please try again later.' 
        });
    }
});

// =====================================================
// POST /api/auth/login
// Verify user credentials and create session
// =====================================================
router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        // Validation: Check for empty fields
        if (!email || !password) {
            return res.status(400).json({ 
                success: false, 
                message: 'Email and password are required.' 
            });
        }

        // Find user by email
        const [users] = await db.query(
            'SELECT * FROM users WHERE email = ?',
            [email]
        );

        if (users.length === 0) {
            return res.status(401).json({ 
                success: false, 
                message: 'Invalid email or password.' 
            });
        }

        const user = users[0];

        // Compare password with stored hash
        const isPasswordValid = await bcrypt.compare(password, user.password);

        if (!isPasswordValid) {
            return res.status(401).json({ 
                success: false, 
                message: 'Invalid email or password.' 
            });
        }

        // Create session for the authenticated user
        req.session.userId = user.id;
        req.session.username = user.username;
        req.session.email = user.email;

        console.log(`✅ User logged in: ${user.username}`);

        res.json({ 
            success: true, 
            message: 'Login successful!',
            user: {
                id: user.id,
                username: user.username,
                email: user.email
            }
        });

    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Server error. Please try again later.' 
        });
    }
});

// =====================================================
// POST /api/auth/logout
// Destroy user session
// =====================================================
router.post('/logout', (req, res) => {
    req.session.destroy((err) => {
        if (err) {
            return res.status(500).json({ 
                success: false, 
                message: 'Logout failed.' 
            });
        }
        res.json({ 
            success: true, 
            message: 'Logged out successfully.' 
        });
    });
});

// =====================================================
// POST /api/auth/forgot-password
// Generate OTP and simulate sending via email
// =====================================================
router.post('/forgot-password', async (req, res) => {
    try {
        const { email } = req.body;

        // Validation: Check for empty email
        if (!email) {
            return res.status(400).json({ 
                success: false, 
                message: 'Email address is required.' 
            });
        }

        // Find user by email
        const [users] = await db.query(
            'SELECT * FROM users WHERE email = ?',
            [email]
        );

        if (users.length === 0) {
            return res.status(404).json({ 
                success: false, 
                message: 'No account found with this email.' 
            });
        }

        // Generate a random 6-digit OTP
        const otp = Math.floor(100000 + Math.random() * 900000).toString();

        // Set OTP expiration to 10 minutes from now
        const otpExpires = new Date(Date.now() + 10 * 60 * 1000);

        // Store OTP in the database
        await db.query(
            'UPDATE users SET otp_code = ?, otp_expires = ? WHERE email = ?',
            [otp, otpExpires, email]
        );

        // Simulate sending OTP via email (logged to console)
        console.log('═══════════════════════════════════════════');
        console.log(`📧 OTP for ${email}: ${otp}`);
        console.log(`   Expires at: ${otpExpires.toLocaleTimeString()}`);
        console.log('═══════════════════════════════════════════');

        res.json({ 
            success: true, 
            message: 'OTP has been sent to your email. Check console for OTP (simulation).',
            // In production, remove this line. For lab demo purposes:
            otp_hint: `Check server console for OTP`
        });

    } catch (error) {
        console.error('Forgot password error:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Server error. Please try again later.' 
        });
    }
});

// =====================================================
// POST /api/auth/reset-password
// Verify OTP and set new password
// =====================================================
router.post('/reset-password', async (req, res) => {
    try {
        const { email, otp, newPassword } = req.body;

        // Validation: Check for empty fields
        if (!email || !otp || !newPassword) {
            return res.status(400).json({ 
                success: false, 
                message: 'All fields are required.' 
            });
        }

        // Validation: Password strength
        const passwordRegex = /^(?=.*[A-Z])(?=.*\d).{8,}$/;
        if (!passwordRegex.test(newPassword)) {
            return res.status(400).json({ 
                success: false, 
                message: 'Password must be at least 8 characters with 1 uppercase letter and 1 number.' 
            });
        }

        // Find user and verify OTP
        const [users] = await db.query(
            'SELECT * FROM users WHERE email = ? AND otp_code = ?',
            [email, otp]
        );

        if (users.length === 0) {
            return res.status(400).json({ 
                success: false, 
                message: 'Invalid OTP code.' 
            });
        }

        const user = users[0];

        // Check if OTP has expired
        if (new Date() > new Date(user.otp_expires)) {
            return res.status(400).json({ 
                success: false, 
                message: 'OTP has expired. Please request a new one.' 
            });
        }

        // Hash the new password
        const saltRounds = 10;
        const hashedPassword = await bcrypt.hash(newPassword, saltRounds);

        // Update password and clear OTP
        await db.query(
            'UPDATE users SET password = ?, otp_code = NULL, otp_expires = NULL WHERE email = ?',
            [hashedPassword, email]
        );

        console.log(`✅ Password reset successful for: ${email}`);

        res.json({ 
            success: true, 
            message: 'Password has been reset successfully! Please login with your new password.' 
        });

    } catch (error) {
        console.error('Reset password error:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Server error. Please try again later.' 
        });
    }
});

// =====================================================
// GET /api/auth/check-session
// Check if the user is currently logged in
// =====================================================
router.get('/check-session', (req, res) => {
    if (req.session && req.session.userId) {
        res.json({ 
            success: true, 
            loggedIn: true,
            user: {
                id: req.session.userId,
                username: req.session.username,
                email: req.session.email
            }
        });
    } else {
        res.json({ 
            success: true, 
            loggedIn: false 
        });
    }
});

module.exports = router;
