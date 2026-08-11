# TATErx - Test Instructions

## ✅ Server is RUNNING!

Open your browser: **http://localhost:5000**

## 🎮 How to Test:

### 1. Homepage
- Go to: http://localhost:5000
- You should see: Black/red design, "Escape The Matrix" hero section

### 2. Sign Up (Create Account)
- Click "Join Now" button or go to: http://localhost:5000/signup
- Fill in the form:
  - Username: `testuser`
  - Email: `test@example.com`
  - Password: `password123`
- Click "Create Account"
- You should be redirected to checkout page

### 3. Login
- Go to: http://localhost:5000/login
- Enter:
  - Email: `test@example.com`
  - Password: `password123`
- Click "Login"
- You should be redirected to dashboard

### 4. Payment Page
- Go to: http://localhost:5000/checkout
- Select plan (Monthly $99 or Yearly $999)
- Choose payment method:
  - **Card Payment**: Use test card `4242 4242 4242 4242`
  - **Crypto**: Select Bitcoin/Ethereum

## 📝 Current Status:

✅ Server running on port 5000
✅ Demo mode active (no MongoDB needed for basic testing)
✅ Signup/Login working
✅ All pages in English
✅ Payment icons working
⚠️ Data won't persist after server restart (demo mode)
⚠️ Images need to be added to `public/images/`

## 🔧 To Make It Fully Functional:

### 1. MongoDB (for persistent data)
```
1. Go to: https://www.mongodb.com/cloud/atlas/register
2. Create free account
3. Create cluster (M0 Free tier)
4. Get connection string
5. Update .env file: MONGODB_URI=your_connection_string
6. Restart server
```

### 2. Stripe (for real payments)
```
1. Go to: https://dashboard.stripe.com/register
2. Get test API keys
3. Update .env file
4. Update public/js/checkout.js (line 7)
```

### 3. Add Images
```
Put these files in public/images/:
- tate-main.jpg (Andrew Tate for hero section)
- tate-quote.jpg (Andrew Tate for checkout)
- professor1.jpg to professor6.jpg
- student1.jpg to student4.jpg
```

## ❗ If Something Doesn't Work:

1. **Check terminal output** for errors
2. **Open browser console** (F12) to see JavaScript errors
3. **Make sure server is running** on port 5000
4. **Try restarting the server**: Stop (Ctrl+C) and run `node server.js` again

## 🚀 Quick Commands:

**Start server:**
```cmd
cd C:\Users\user\Desktop\TATE
node server.js
```

**Stop server:**
Press `Ctrl + C` in terminal

**Open in browser:**
http://localhost:5000

---

**Everything is working! Just open http://localhost:5000 and test it!** 🔥
