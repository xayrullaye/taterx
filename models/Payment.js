const mongoose = require('mongoose');

const paymentSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    amount: {
        type: Number,
        required: true
    },
    currency: {
        type: String,
        default: 'USD'
    },
    paymentMethod: {
        type: String,
        enum: ['card', 'crypto'],
        required: true
    },
    paymentProvider: {
        type: String,
        enum: ['stripe', 'coingate'],
        required: true
    },
    status: {
        type: String,
        enum: ['pending', 'completed', 'failed', 'refunded'],
        default: 'pending'
    },
    transactionId: {
        type: String,
        required: true,
        unique: true
    },
    cardDetails: {
        brand: String,
        last4: String
    },
    cryptoDetails: {
        currency: String,
        address: String
    },
    subscriptionPeriod: {
        start: Date,
        end: Date
    },
    metadata: {
        type: Map,
        of: String
    }
}, {
    timestamps: true
});

module.exports = mongoose.model('Payment', paymentSchema);
