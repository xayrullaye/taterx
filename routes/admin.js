const express = require('express');
const router = express.Router();
const { verifyToken, isAdmin } = require('../middleware/auth');
const User = require('../models/User');
const Payment = require('../models/Payment');
const News = require('../models/News');

// All admin routes require authentication and admin role
router.use(verifyToken, isAdmin);

// @route   GET /api/admin/stats
// @desc    Get dashboard statistics
// @access  Admin
router.get('/stats', async (req, res) => {
    try {
        const totalUsers = await User.countDocuments();
        const activeSubscriptions = await User.countDocuments({ 'subscription.status': 'active' });
        const totalRevenue = await Payment.aggregate([
            { $match: { status: 'completed' } },
            { $group: { _id: null, total: { $sum: '$amount' } } }
        ]);
        const recentPayments = await Payment.find()
            .sort({ createdAt: -1 })
            .limit(10)
            .populate('user', 'username email');

        res.json({
            success: true,
            stats: {
                totalUsers,
                activeSubscriptions,
                totalRevenue: totalRevenue[0]?.total || 0,
                recentPayments
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to fetch statistics'
        });
    }
});

// @route   GET /api/admin/users
// @desc    Get all users
// @access  Admin
router.get('/users', async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 20;
        const skip = (page - 1) * limit;

        const users = await User.find()
            .select('-password')
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit);

        const total = await User.countDocuments();

        res.json({
            success: true,
            users,
            pagination: {
                page,
                limit,
                total,
                pages: Math.ceil(total / limit)
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to fetch users'
        });
    }
});

// @route   PUT /api/admin/users/:id/subscription
// @desc    Update user subscription
// @access  Admin
router.put('/users/:id/subscription', async (req, res) => {
    try {
        const { status, plan, endDate } = req.body;
        const user = await User.findById(req.params.id);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        if (status) user.subscription.status = status;
        if (plan) user.subscription.plan = plan;
        if (endDate) user.subscription.endDate = new Date(endDate);

        await user.save();

        res.json({
            success: true,
            message: 'Subscription updated successfully',
            user
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to update subscription'
        });
    }
});

// @route   DELETE /api/admin/users/:id
// @desc    Delete user
// @access  Admin
router.delete('/users/:id', async (req, res) => {
    try {
        const user = await User.findByIdAndDelete(req.params.id);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        // Also delete user's payments
        await Payment.deleteMany({ user: req.params.id });

        res.json({
            success: true,
            message: 'User deleted successfully'
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to delete user'
        });
    }
});

// News Management

// @route   GET /api/admin/news
// @desc    Get all news
// @access  Admin
router.get('/news', async (req, res) => {
    try {
        const news = await News.find()
            .populate('author', 'username email')
            .sort({ createdAt: -1 });

        res.json({
            success: true,
            news
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to fetch news'
        });
    }
});

// @route   POST /api/admin/news
// @desc    Create news
// @access  Admin
router.post('/news', async (req, res) => {
    try {
        const { title, content, excerpt, category, featuredImage } = req.body;

        const news = new News({
            title,
            content,
            excerpt,
            category,
            featuredImage,
            author: req.user._id,
            status: 'published',
            publishedAt: new Date()
        });

        await news.save();

        res.status(201).json({
            success: true,
            message: 'News created successfully',
            news
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to create news'
        });
    }
});

// @route   PUT /api/admin/news/:id
// @desc    Update news
// @access  Admin
router.put('/news/:id', async (req, res) => {
    try {
        const { title, content, excerpt, category, featuredImage, status } = req.body;

        const news = await News.findById(req.params.id);

        if (!news) {
            return res.status(404).json({
                success: false,
                message: 'News not found'
            });
        }

        if (title) news.title = title;
        if (content) news.content = content;
        if (excerpt) news.excerpt = excerpt;
        if (category) news.category = category;
        if (featuredImage) news.featuredImage = featuredImage;
        if (status) news.status = status;

        await news.save();

        res.json({
            success: true,
            message: 'News updated successfully',
            news
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to update news'
        });
    }
});

// @route   DELETE /api/admin/news/:id
// @desc    Delete news
// @access  Admin
router.delete('/news/:id', async (req, res) => {
    try {
        const news = await News.findByIdAndDelete(req.params.id);

        if (!news) {
            return res.status(404).json({
                success: false,
                message: 'News not found'
            });
        }

        res.json({
            success: true,
            message: 'News deleted successfully'
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to delete news'
        });
    }
});

module.exports = router;
