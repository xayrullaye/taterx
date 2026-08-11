const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

// Admin credentials
const ADMIN_EMAIL = 'admin@taterx.com';
const ADMIN_PASSWORD = 'TateAdmin2024!';
const ADMIN_USERNAME = 'admin';

const createAdmin = async () => {
    try {
        // Connect to MongoDB
        await mongoose.connect(process.env.MONGODB_URI, {
            useNewUrlParser: true,
            useUnifiedTopology: true,
        });
        console.log('✅ MongoDB Connected');

        const User = require('../models/User');

        // Check if admin exists
        const existingAdmin = await User.findOne({ email: ADMIN_EMAIL });
        
        if (existingAdmin) {
            console.log('⚠️  Admin already exists!');
            console.log('📧 Email:', ADMIN_EMAIL);
            console.log('🔐 Use your existing password');
            process.exit(0);
        }

        // Hash password
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(ADMIN_PASSWORD, salt);

        // Create admin user
        const admin = new User({
            username: ADMIN_USERNAME,
            email: ADMIN_EMAIL,
            password: hashedPassword,
            role: 'admin',
            subscription: {
                status: 'active',
                plan: 'lifetime'
            },
            profile: {
                firstName: 'Admin',
                lastName: 'TATErx'
            }
        });

        // Save without triggering pre-save hook (password already hashed)
        await User.collection.insertOne(admin.toObject());

        console.log('');
        console.log('🎉 ADMIN CREATED SUCCESSFULLY!');
        console.log('================================');
        console.log('📧 Email:', ADMIN_EMAIL);
        console.log('🔐 Password:', ADMIN_PASSWORD);
        console.log('👤 Username:', ADMIN_USERNAME);
        console.log('🔑 Role: admin');
        console.log('================================');
        console.log('');
        console.log('🌐 Login at: http://localhost:5000/login');
        console.log('');

        process.exit(0);

    } catch (error) {
        console.error('❌ Error creating admin:', error.message);
        process.exit(1);
    }
};

createAdmin();
