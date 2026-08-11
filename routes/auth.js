const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const { body, validationResult } = require('express-validator');
const User = require('../models/User');
const { verifyToken } = require('../middleware/auth');

// Generate JWT Token
const generateToken = (userId) => {
    return jwt.sign({ userId }, process.env.JWT_SECRET, {
        expiresIn: '30d'
    });
};

// @route   POST /api/auth/signup
// @desc    Register new user
// @access  Public
router.post('/signup', [
    body('username').trim().isLength({ min: 3 }).withMessage('Username must be at least 3 characters'),
    body('email').isEmail().normalizeEmail().withMessage('Please provide a valid email'),
    body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters')
], async (req, res) => {
    try {
        // Validate input
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                message: errors.array()[0].msg,
                errors: errors.array()
            });
        }

        const { username, email, password, firstName, lastName } = req.body;

        // Check if user already exists
        const existingUser = await User.findOne({
            $or: [{ email }, { username }]
        }).catch(() => null);

        if (existingUser) {
            return res.status(400).json({
                success: false,
                message: 'User with this email or username already exists'
            });
        }

        // Create new user
        const user = new User({
            username,
            email,
            password,
            profile: {
                firstName: firstName || '',
                lastName: lastName || ''
            }
        });

        await user.save().catch(err => {
            // If MongoDB is not connected, save to demo storage
            if (!global.demoUsers) global.demoUsers = [];
            const demoUser = {
                _id: Date.now().toString(),
                username,
                email,
                password,
                role: 'user',
                subscription: {
                    status: 'inactive',
                    plan: 'none'
                },
                profile: {
                    firstName: firstName || '',
                    lastName: lastName || ''
                },
                createdAt: new Date()
            };
            global.demoUsers.push(demoUser);
            Object.assign(user, demoUser);
        });

        // Generate token
        const token = generateToken(user._id);

        res.status(201).json({
            success: true,
            message: 'Account created successfully',
            token,
            user: {
                id: user._id,
                username: user.username,
                email: user.email,
                role: user.role || 'user',
                subscription: user.subscription || { status: 'inactive', plan: 'none' }
            }
        });

    } catch (error) {
        console.error('Signup error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error during registration. Please try again.'
        });
    }
});

// @route   POST /api/auth/login
// @desc    Login user
// @access  Public
router.post('/login', [
    body('email').isEmail().normalizeEmail().withMessage('Please provide a valid email'),
    body('password').notEmpty().withMessage('Password is required')
], async (req, res) => {
    try {
        // Validate input
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                message: errors.array()[0].msg,
                errors: errors.array()
            });
        }

        const { email, password } = req.body;

        // Find user
        let user = await User.findOne({ email }).catch(() => null);

        // Fallback to demo storage
        if (!user && global.demoUsers) {
            const demoUser = global.demoUsers.find(u => u.email === email);
            if (demoUser) {
                user = demoUser;
            }
        }

        if (!user) {
            return res.status(401).json({
                success: false,
                message: 'Invalid email or password'
            });
        }

        // Check password
        let isMatch = false;
        if (user.comparePassword) {
            isMatch = await user.comparePassword(password);
        } else {
            // Demo mode - simple comparison
            isMatch = user.password === password;
        }

        if (!isMatch) {
            return res.status(401).json({
                success: false,
                message: 'Invalid email or password'
            });
        }

        // Update last login
        if (user.save) {
            user.lastLogin = new Date();
            await user.save().catch(() => {});
        }

        // Generate token
        const token = generateToken(user._id || user.id);

        res.json({
            success: true,
            message: 'Login successful',
            token,
            user: {
                id: user._id || user.id,
                username: user.username,
                email: user.email,
                role: user.role || 'user',
                subscription: user.subscription || { status: 'inactive', plan: 'none' },
                profile: user.profile || {}
            }
        });

    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error during login. Please try again.'
        });
    }
});

// @route   GET /api/auth/me
// @desc    Get current user
// @access  Private
router.get('/me', verifyToken, async (req, res) => {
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

// @route   POST /api/auth/logout
// @desc    Logout user
// @access  Private
router.post('/logout', verifyToken, (req, res) => {
    res.json({
        success: true,
        message: 'Logged out successfully'
    });
});

module.exports = router;
