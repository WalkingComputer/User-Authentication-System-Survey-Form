// =====================================================
// Survey Routes
// Handles: Submit survey, Get all responses
// =====================================================

const express = require('express');
const router = express.Router();
const db = require('../config/db');

// =====================================================
// POST /api/survey/submit
// Store a new survey response in the database
// =====================================================
router.post('/submit', async (req, res) => {
    try {
        const {
            name,
            age,
            gender,
            email,
            programming_languages_known,
            preferred_language,
            satisfaction_level,
            lab_infrastructure_rating,
            favorite_ide,
            preferred_lab_time,
            suggestions,
            submission_date
        } = req.body;

        // Validation: Check required fields
        if (!name || !age || !gender || !email || !satisfaction_level || 
            !lab_infrastructure_rating || !submission_date) {
            return res.status(400).json({
                success: false,
                message: 'Please fill in all required fields.'
            });
        }

        // Validation: Age must be a valid number
        if (isNaN(age) || age < 1 || age > 120) {
            return res.status(400).json({
                success: false,
                message: 'Please enter a valid age.'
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

        // Validation: Rating must be between 1 and 5
        if (lab_infrastructure_rating < 1 || lab_infrastructure_rating > 5) {
            return res.status(400).json({
                success: false,
                message: 'Lab infrastructure rating must be between 1 and 5.'
            });
        }

        // Get user ID from session (if logged in)
        const userId = req.session && req.session.userId ? req.session.userId : null;

        // Convert programming languages array to comma-separated string
        const languagesString = Array.isArray(programming_languages_known) 
            ? programming_languages_known.join(', ') 
            : programming_languages_known || '';

        // Insert survey response into the database
        const [result] = await db.query(
            `INSERT INTO survey_responses 
            (user_id, name, age, gender, email, programming_languages_known, 
             preferred_language, satisfaction_level, lab_infrastructure_rating, 
             favorite_ide, preferred_lab_time, suggestions, submission_date) 
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                userId,
                name,
                parseInt(age),
                gender,
                email,
                languagesString,
                preferred_language || null,
                satisfaction_level,
                parseInt(lab_infrastructure_rating),
                favorite_ide || null,
                preferred_lab_time || null,
                suggestions || null,
                submission_date
            ]
        );

        console.log(`✅ Survey response submitted by: ${name} (ID: ${result.insertId})`);

        res.status(201).json({
            success: true,
            message: 'Survey submitted successfully! Thank you for your feedback.',
            responseId: result.insertId
        });

    } catch (error) {
        console.error('Survey submission error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error. Please try again later.'
        });
    }
});

// =====================================================
// GET /api/survey/responses
// Retrieve all survey responses (for admin/demo)
// =====================================================
router.get('/responses', async (req, res) => {
    try {
        const [responses] = await db.query(
            `SELECT sr.*, u.username 
             FROM survey_responses sr 
             LEFT JOIN users u ON sr.user_id = u.id 
             ORDER BY sr.created_at DESC`
        );

        res.json({
            success: true,
            count: responses.length,
            data: responses
        });

    } catch (error) {
        console.error('Fetch responses error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error. Please try again later.'
        });
    }
});

module.exports = router;
