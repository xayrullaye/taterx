const express = require('express');
const router = express.Router();
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
const { verifyToken } = require('../middleware/auth');
const Payment = require('../models/Payment');
const User = require('../models/User');

// @route   POST /api/payment/create-card-payment
// @desc    Create card payment with Stripe
// @access  Private
router.post('/create-card-payment', verifyToken, async (req, res) => {
    try {
        const { paymentMethodId, plan, amount, demo } = req.body;

        if (!paymentMethodId || !plan || !amount) {
            return res.status(400).json({
                success: false,
                message: 'Missing required payment information'
            });
        }

        let paymentIntent;

        // DEMO MODE: Simulate successful payment
        if (demo || !process.env.STRIPE_SECRET_KEY || process.env.STRIPE_SECRET_KEY === 'sk_test_51xxxxxxxxxxxxx') {
            console.log('💡 Processing payment in DEMO mode');
            paymentIntent = {
                status: 'succeeded',
                id: `demo_pi_${Date.now()}`,
                payment_method_details: {
                    card: {
                        brand: 'visa',
                        last4: '4242'
                    }
                }
            };
        } else {
            // REAL STRIPE MODE
            paymentIntent = await stripe.paymentIntents.create({
                amount: amount * 100, // Convert to cents
                currency: 'usd',
                payment_method: paymentMethodId,
                confirm: true,
                automatic_payment_methods: {
                    enabled: true,
                    allow_redirects: 'never'
                },
                metadata: {
                    userId: req.user._id.toString(),
                    plan: plan
                }
            });
        }

        if (paymentIntent.status === 'succeeded') {
            // Calculate subscription period
            const startDate = new Date();
            const endDate = new Date();
            if (plan === 'monthly') {
                endDate.setMonth(endDate.getMonth() + 1);
            } else if (plan === 'yearly') {
                endDate.setFullYear(endDate.getFullYear() + 1);
            }

            // Save payment record
            const payment = new Payment({
                user: req.user._id,
                amount: amount,
                currency: 'USD',
                paymentMethod: 'card',
                paymentProvider: 'stripe',
                status: 'completed',
                transactionId: paymentIntent.id,
                cardDetails: {
                    brand: paymentIntent.payment_method_details?.card?.brand,
                    last4: paymentIntent.payment_method_details?.card?.last4
                },
                subscriptionPeriod: {
                    start: startDate,
                    end: endDate
                }
            });

            await payment.save();

            // Update user subscription
            req.user.subscription = {
                status: 'active',
                plan: plan,
                startDate: startDate,
                endDate: endDate,
                paymentMethod: 'card'
            };

            await req.user.save();

            res.json({
                success: true,
                message: 'Payment successful',
                payment: payment
            });

        } else {
            throw new Error('Payment failed');
        }

    } catch (error) {
        console.error('Card payment error:', error);
        res.status(500).json({
            success: false,
            message: error.message || 'Payment processing failed'
        });
    }
});

// @route   POST /api/payment/create-crypto-payment
// @desc    Create crypto payment address
// @access  Private
router.post('/create-crypto-payment', verifyToken, async (req, res) => {
    try {
        const { cryptocurrency, plan, amount } = req.body;

        if (!cryptocurrency || !plan || !amount) {
            return res.status(400).json({
                success: false,
                message: 'Missing required payment information'
            });
        }

        // In production, integrate with CoinGate or similar crypto payment processor
        // For demo, we'll generate a mock address and amount
        
        const cryptoRates = {
            bitcoin: 0.0025,  // Example: $99 = 0.0025 BTC
            ethereum: 0.05,   // Example: $99 = 0.05 ETH
            usdt: 99,         // Example: $99 = 99 USDT
            usdc: 99          // Example: $99 = 99 USDC
        };

        const cryptoAmount = (amount * cryptoRates[cryptocurrency]).toFixed(8);
        
        // Generate payment address (in production, use actual payment processor)
        const mockAddresses = {
            bitcoin: '1A1zP1eP5QGefi2DMPTfTL5SLmv7DivfNa',
            ethereum: '0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb5',
            usdt: '0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb5',
            usdc: '0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb5'
        };

        const address = mockAddresses[cryptocurrency];

        // Create pending payment record
        const startDate = new Date();
        const endDate = new Date();
        if (plan === 'monthly') {
            endDate.setMonth(endDate.getMonth() + 1);
        } else if (plan === 'yearly') {
            endDate.setFullYear(endDate.getFullYear() + 1);
        }

        const payment = new Payment({
            user: req.user._id,
            amount: amount,
            currency: 'USD',
            paymentMethod: 'crypto',
            paymentProvider: 'coingate',
            status: 'pending',
            transactionId: `crypto_${Date.now()}_${req.user._id}`,
            cryptoDetails: {
                currency: cryptocurrency,
                address: address
            },
            subscriptionPeriod: {
                start: startDate,
                end: endDate
            }
        });

        await payment.save();

        res.json({
            success: true,
            cryptoAmount: cryptoAmount,
            cryptocurrency: cryptocurrency.toUpperCase(),
            address: address,
            paymentId: payment._id
        });

    } catch (error) {
        console.error('Crypto payment error:', error);
        res.status(500).json({
            success: false,
            message: error.message || 'Failed to create crypto payment'
        });
    }
});

// @route   POST /api/payment/verify-crypto-payment
// @desc    Verify crypto payment
// @access  Private
router.post('/verify-crypto-payment', verifyToken, async (req, res) => {
    try {
        const { cryptocurrency, plan } = req.body;

        // Find pending payment for this user
        const payment = await Payment.findOne({
            user: req.user._id,
            status: 'pending',
            'cryptoDetails.currency': cryptocurrency
        }).sort({ createdAt: -1 });

        if (!payment) {
            return res.status(404).json({
                success: false,
                message: 'No pending payment found'
            });
        }

        // In production, verify payment with blockchain or payment processor
        // For demo, we'll simulate a check
        
        // Simulate: 50% chance payment is confirmed after 2 minutes
        const paymentAge = (Date.now() - payment.createdAt.getTime()) / 1000 / 60; // minutes
        const confirmed = paymentAge > 2 && Math.random() > 0.5;

        if (confirmed) {
            // Update payment status
            payment.status = 'completed';
            await payment.save();

            // Update user subscription
            req.user.subscription = {
                status: 'active',
                plan: plan,
                startDate: payment.subscriptionPeriod.start,
                endDate: payment.subscriptionPeriod.end,
                paymentMethod: 'crypto'
            };

            await req.user.save();

            res.json({
                success: true,
                confirmed: true,
                message: 'Payment confirmed'
            });
        } else {
            res.json({
                success: true,
                confirmed: false,
                message: 'Payment not yet confirmed'
            });
        }

    } catch (error) {
        console.error('Verify crypto payment error:', error);
        res.status(500).json({
            success: false,
            message: error.message || 'Failed to verify payment'
        });
    }
});

// @route   GET /api/payment/history
// @desc    Get user payment history
// @access  Private
router.get('/history', verifyToken, async (req, res) => {
    try {
        const payments = await Payment.find({ user: req.user._id })
            .sort({ createdAt: -1 })
            .limit(20);

        res.json({
            success: true,
            payments
        });

    } catch (error) {
        console.error('Payment history error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch payment history'
        });
    }
});

// @route   POST /api/payment/cancel-subscription
// @desc    Cancel subscription
// @access  Private
router.post('/cancel-subscription', verifyToken, async (req, res) => {
    try {
        if (req.user.subscription.status !== 'active') {
            return res.status(400).json({
                success: false,
                message: 'No active subscription to cancel'
            });
        }

        // Update subscription status
        req.user.subscription.status = 'cancelled';
        await req.user.save();

        res.json({
            success: true,
            message: 'Subscription cancelled successfully'
        });

    } catch (error) {
        console.error('Cancel subscription error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to cancel subscription'
        });
    }
});

module.exports = router;
