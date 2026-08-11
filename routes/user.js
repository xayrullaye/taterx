const express = require('express');
const router = express.Router();
const { verifyToken, hasActiveSubscription } = require('../middleware/auth');

// @route   GET /api/user/profile
// @desc    Get user profile
// @access  Private
router.get('/profile', verifyToken, async (req, res) => {
    try {
        res.json({
            success: true,
            user: req.user
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
});

// @route   PUT /api/user/profile
// @desc    Update user profile
// @access  Private
router.put('/profile', verifyToken, async (req, res) => {
    try {
        const { firstName, lastName, phone, country } = req.body;

        if (firstName) req.user.profile.firstName = firstName;
        if (lastName) req.user.profile.lastName = lastName;
        if (phone) req.user.profile.phone = phone;
        if (country) req.user.profile.country = country;

        await req.user.save();

        res.json({
            success: true,
            message: 'Profile updated successfully',
            user: req.user
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to update profile'
        });
    }
});

// @route   GET /api/user/campuses
// @desc    Get available campuses
// @access  Private (requires active subscription)
router.get('/campuses', verifyToken, hasActiveSubscription, async (req, res) => {
    try {
        const campuses = [
            {
                id: 1,
                name: 'Crypto Trading',
                description: 'Master cryptocurrency trading',
                icon: '💰',
                lessons: 45,
                professor: 'Prof. Crypto'
            },
            {
                id: 2,
                name: 'Content Creation',
                description: 'Build your personal brand',
                icon: '🎥',
                lessons: 38,
                professor: 'Prof. Creator'
            },
            {
                id: 3,
                name: 'E-Commerce',
                description: 'Build profitable online stores',
                icon: '🛍️',
                lessons: 42,
                professor: 'Prof. Commerce'
            }
            // Add more campuses
        ];

        res.json({
            success: true,
            campuses
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to fetch campuses'
        });
    }
});

module.exports = router;
