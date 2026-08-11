# TATErx Platform

A complete education platform inspired by The Real World, featuring payment processing (Visa, Mastercard, Cryptocurrency), user authentication, admin panel, and member dashboard.

## Features

### Frontend
- Modern, responsive design matching The Real World aesthetic
- Landing page with hero section, features, and pricing
- User authentication (Login/Signup)
- Secure checkout with multiple payment options
- Member dashboard
- Admin panel

### Backend
- Node.js + Express REST API
- MongoDB database with Mongoose
- JWT authentication
- Stripe payment integration (Visa/Mastercard)
- Cryptocurrency payment support
- Role-based access control (User/Admin)

### Payment Options
- **Monthly Plan**: $99/month
- **Yearly Plan**: $999/year (Save $189)
- **Payment Methods**:
  - Credit/Debit Cards (Visa, Mastercard, Amex, Discover)
  - Cryptocurrency (Bitcoin, Ethereum, USDT, USDC)

## Setup Instructions

### Prerequisites
- Node.js (v16 or higher)
- MongoDB (local or Atlas)
- Stripe account for payment processing

### Installation

1. **Install Dependencies**
```cmd
npm install
```

2. **Configure Environment Variables**

Edit the `.env` file with your actual credentials:

```env
# MongoDB
MONGODB_URI=mongodb://localhost:27017/taterx
# or use MongoDB Atlas:
# MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/taterx

# JWT Secret (change this!)
JWT_SECRET=your-super-secret-jwt-key-change-this

# Stripe Keys (get from https://dashboard.stripe.com/apikeys)
STRIPE_SECRET_KEY=sk_test_xxxxxxxxxxxxx
STRIPE_PUBLISHABLE_KEY=pk_test_xxxxxxxxxxxxx

# Server
PORT=5000
```

3. **Get Stripe API Keys**

- Go to https://dashboard.stripe.com/register
- Create an account
- Navigate to Developers > API Keys
- Copy your test keys to `.env`
- Update `public/js/checkout.js` with your publishable key

4. **Start MongoDB**

If using local MongoDB:
```cmd
mongod
```

5. **Start the Server**

Development mode:
```cmd
npm run dev
```

Production mode:
```cmd
npm start
```

6. **Access the Platform**

Open your browser and go to:
- Frontend: http://localhost:5000
- Login: http://localhost:5000/login
- Signup: http://localhost:5000/signup

## Default Admin Account

To create an admin account, use MongoDB or register a user and manually update:

```javascript
// In MongoDB Shell or Compass:
db.users.updateOne(
  { email: "admin@taterx.com" },
  { $set: { role: "admin" } }
)
```

## Project Structure

```
TATE/
├── models/           # Database models
│   ├── User.js
│   ├── Payment.js
│   └── News.js
├── routes/           # API routes
│   ├── auth.js
│   ├── payment.js
│   ├── admin.js
│   └── user.js
├── middleware/       # Custom middleware
│   └── auth.js
├── public/           # Frontend files
│   ├── css/
│   │   ├── style.css
│   │   ├── checkout.css
│   │   └── auth.css
│   ├── js/
│   │   ├── main.js
│   │   └── checkout.js
│   ├── images/       # Add images here
│   ├── index.html
│   ├── login.html
│   ├── signup.html
│   └── checkout.html
├── server.js         # Main server file
├── package.json
├── .env
└── README.md
```

## API Endpoints

### Authentication
- `POST /api/auth/signup` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user
- `POST /api/auth/logout` - Logout user

### Payment
- `POST /api/payment/create-card-payment` - Process card payment
- `POST /api/payment/create-crypto-payment` - Create crypto payment
- `POST /api/payment/verify-crypto-payment` - Verify crypto payment
- `GET /api/payment/history` - Get payment history
- `POST /api/payment/cancel-subscription` - Cancel subscription

### Admin
- `GET /api/admin/stats` - Dashboard statistics
- `GET /api/admin/users` - Get all users
- `PUT /api/admin/users/:id/subscription` - Update subscription
- `DELETE /api/admin/users/:id` - Delete user
- `GET /api/admin/news` - Get all news
- `POST /api/admin/news` - Create news
- `PUT /api/admin/news/:id` - Update news
- `DELETE /api/admin/news/:id` - Delete news

## Testing Payments

### Test Card Numbers (Stripe)
- Success: `4242 4242 4242 4242`
- Decline: `4000 0000 0000 0002`
- Requires authentication: `4000 0025 0000 3155`

Use any future expiry date and any 3-digit CVC.

### Cryptocurrency
The crypto payment system uses a mock implementation. In production, integrate with:
- CoinGate (https://coingate.com)
- Coinbase Commerce (https://commerce.coinbase.com)
- BTCPay Server (https://btcpayserver.org)

## Adding Images

Add these images to `public/images/`:

1. **Payment Icons**:
   - visa.svg
   - mastercard.svg
   - amex.svg
   - discover.svg
   - crypto.svg
   - bitcoin.svg
   - ethereum.svg
   - usdt.svg
   - usdc.svg

2. **Andrew Tate Images**:
   - tate-main.jpg (hero section)
   - tate-quote.jpg (checkout page)

3. **Professor/Student Images**:
   - professor1-6.jpg
   - student1-4.jpg

## Security Notes

⚠️ **Important for Production**:

1. Change JWT_SECRET to a strong random string
2. Use HTTPS in production
3. Enable Stripe webhook signatures
4. Implement rate limiting
5. Add CSRF protection
6. Sanitize user inputs
7. Use environment variables for all secrets
8. Enable MongoDB authentication
9. Implement proper logging
10. Add backup systems

## Support

For issues or questions:
- Check the console for error messages
- Verify MongoDB is running
- Ensure all environment variables are set
- Check Stripe dashboard for payment status

## License

MIT License - Free to use for educational purposes

## Credits

Inspired by The Real World platform design and concept.
